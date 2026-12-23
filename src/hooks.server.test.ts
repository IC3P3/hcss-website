import { beforeAll, describe, expect, it, vi } from 'vitest';
import { hash } from 'argon2';
import { eq } from 'drizzle-orm';
import { db } from '#lib/server/db.ts';
import { Session, User } from '#lib/server/models/User.ts';
import { migrateTestDb } from '#lib/server/test-helpers.ts';
import {
	HTTP_STATUS_CODES,
	THIRTY_DAYS_IN_MS,
	THIRTY_MINUTES_IN_MS
} from '#lib/server/utils/constants.ts';
import { hashSessionToken } from '#lib/server/utils/session.ts';
import { handle } from './hooks.server';

type HandleInput = Parameters<typeof handle>[0];
type MockEvent = HandleInput['event'];

const PROTECTED_ROUTE = '/(forbidden)/admin/(protected)';
const ONE_MINUTE_IN_MS = 60000;

let userId = 0;

beforeAll(async () => {
	migrateTestDb();
	const users = await db
		.insert(User)
		.values({ username: 'hooks-test-admin', passwordHash: await hash('pw') })
		.returning({ id: User.id });
	userId = users[0].id;
});

async function insertSession(
	token: string,
	{ lastSeen = Date.now(), createdAt = Date.now() } = {}
) {
	await db
		.insert(Session)
		.values({ userId, sessionKey: hashSessionToken(token), lastSeen, createdAt });
}

function makeEvent(overrides: { routeId: string; method?: string; session?: string }): MockEvent {
	return {
		cookies: {
			get: () => overrides.session,
			set: vi.fn(),
			delete: vi.fn()
		},
		route: { id: overrides.routeId },
		request: new Request('http://localhost/admin', { method: overrides.method ?? 'GET' }),
		url: new URL('http://localhost/admin'),
		locals: {},
		getClientAddress: () => '127.0.0.1'
	} as unknown as MockEvent;
}

const resolveOk = vi.fn(() => Promise.resolve(new Response('ok')));

describe('protected route guard', () => {
	it('redirects unauthenticated GET requests', async () => {
		const event = makeEvent({ routeId: PROTECTED_ROUTE });
		await expect(handle({ event, resolve: resolveOk })).rejects.toMatchObject({
			status: HTTP_STATUS_CODES.found
		});
	});

	it('blocks unauthenticated POST requests with 401', async () => {
		const event = makeEvent({
			routeId: '/(forbidden)/admin/(protected)/create-event',
			method: 'POST'
		});
		await expect(handle({ event, resolve: resolveOk })).rejects.toMatchObject({
			status: HTTP_STATUS_CODES.unauthorized
		});
	});

	it('lets a valid session through and sets locals.user', async () => {
		await insertSession('valid-token');
		const event = makeEvent({
			routeId: PROTECTED_ROUTE,
			method: 'POST',
			session: 'valid-token'
		});
		const response = await handle({ event, resolve: resolveOk });
		expect(response.status).toBe(HTTP_STATUS_CODES.ok);
		expect(event.locals.user).toEqual({ id: userId });
	});

	it('ignores unauthenticated requests to public routes', async () => {
		const event = makeEvent({ routeId: '/(public)' });
		const response = await handle({ event, resolve: resolveOk });
		expect(response.status).toBe(HTTP_STATUS_CODES.ok);
	});

	it('rejects an expired or unknown session on protected routes', async () => {
		const event = makeEvent({ routeId: PROTECTED_ROUTE, session: 'unbekannter-token' });
		await expect(handle({ event, resolve: resolveOk })).rejects.toMatchObject({
			status: HTTP_STATUS_CODES.found
		});
		expect(event.cookies.delete).toHaveBeenCalled();
	});

	it('rejects an active session older than the absolute lifetime', async () => {
		await insertSession('old-token', {
			createdAt: Date.now() - THIRTY_DAYS_IN_MS - ONE_MINUTE_IN_MS
		});
		const event = makeEvent({ routeId: PROTECTED_ROUTE, session: 'old-token' });
		await expect(handle({ event, resolve: resolveOk })).rejects.toMatchObject({
			status: HTTP_STATUS_CODES.found
		});
	});

	it('rejects a session stored as plaintext token', async () => {
		await db
			.insert(Session)
			.values({
				userId,
				sessionKey: 'plain-token',
				lastSeen: Date.now(),
				createdAt: Date.now()
			});
		const event = makeEvent({ routeId: PROTECTED_ROUTE, session: 'plain-token' });
		await expect(handle({ event, resolve: resolveOk })).rejects.toMatchObject({
			status: HTTP_STATUS_CODES.found
		});
	});
});

describe('session rotation', () => {
	it('replaces a stale token and stores only its hash', async () => {
		await insertSession('stale-token', {
			lastSeen: Date.now() - THIRTY_MINUTES_IN_MS - ONE_MINUTE_IN_MS
		});
		const event = makeEvent({ routeId: PROTECTED_ROUTE, session: 'stale-token' });

		await handle({ event, resolve: resolveOk });

		const set = vi.mocked(event.cookies.set);
		expect(set).toHaveBeenCalledWith('session', expect.any(String), expect.any(Object));
		const newToken = set.mock.calls[0][1];
		const rows = await db
			.select({ sessionKey: Session.sessionKey })
			.from(Session)
			.where(eq(Session.sessionKey, hashSessionToken(newToken)));
		expect(rows).toHaveLength(1);

		const oldEvent = makeEvent({ routeId: PROTECTED_ROUTE, session: 'stale-token' });
		await expect(handle({ event: oldEvent, resolve: resolveOk })).rejects.toMatchObject({
			status: HTTP_STATUS_CODES.found
		});
	});
});
