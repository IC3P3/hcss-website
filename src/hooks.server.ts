import { error, redirect, type RequestEvent } from '@sveltejs/kit';
import type { Handle, HandleServerError } from '@sveltejs/kit/hooks';
import { and, eq, gt, lt } from 'drizzle-orm';
import { db } from '#lib/server/db.ts';
import { dev } from '$app/env';
import { resolve as resolvePath } from '$app/paths';
import { Session } from '#lib/server/models/User.ts';
import { generateSessionToken, hashSessionToken } from '#lib/server/utils/session.ts';
import { logger } from '#lib/server/utils/logger.ts';
import {
	HTTP_STATUS_CODES,
	ONE_DAY_IN_MS,
	THIRTY_DAYS_IN_MS,
	THIRTY_MINUTES_IN_MS,
	THREE_DAYS_IN_MS,
	THREE_DAYS_IN_S
} from '#lib/server/utils/constants.ts';

const cleanup = { lastRun: 0 };

export const handle: Handle = async ({ event, resolve }) => {
	const session = event.cookies.get('session');

	if (session) {
		await authenticate(event, session);
	}

	if (event.route.id?.includes('/(protected)') && !event.locals.user) {
		if (event.request.method === 'GET') {
			redirect(HTTP_STATUS_CODES.found, resolvePath('/(public)'));
		}
		logger.warn('Unauthenticated action attempt', {
			path: event.url.pathname,
			method: event.request.method,
			ip: event.getClientAddress()
		});
		error(HTTP_STATUS_CODES.unauthorized, 'Nicht angemeldet.');
	}

	return await resolve(event);
};

export const handleError: HandleServerError = ({ kind, error: caught, event }) => {
	// App and validation errors are expected responses, not server faults.
	if (kind === 'app' || kind === 'validation') return;
	const status = kind === 'framework' ? caught.status : HTTP_STATUS_CODES.internalServerError;
	// 404s from bots and stale links would flood the log.
	if (status < HTTP_STATUS_CODES.internalServerError) return;
	logger.error('Unhandled server error', {
		status,
		message: kind === 'framework' ? caught.message : 'Internal Error',
		path: event.url.pathname,
		method: event.request.method,
		error: kind === 'unknown' ? stackOf(caught) : undefined
	});
};

function stackOf(caught: unknown) {
	return caught instanceof Error ? (caught.stack ?? caught.message) : String(caught);
}

async function authenticate(event: RequestEvent, session: string) {
	const dateNow = Date.now();
	// Sweep expired sessions at most once per day (not on every request);
	// reset lastRun on failure so the next request retries.
	if (cleanup.lastRun < dateNow - ONE_DAY_IN_MS) {
		cleanup.lastRun = dateNow;
		db.delete(Session)
			.where(lt(Session.lastSeen, dateNow - THREE_DAYS_IN_MS))
			.catch((err) => {
				logger.warn('Session sweep failed', { error: String(err) });
				cleanup.lastRun = 0;
			});
	}

	const user = await db
		.select({
			userId: Session.userId,
			lastSeen: Session.lastSeen
		})
		.from(Session)
		.where(
			and(
				eq(Session.sessionKey, hashSessionToken(session)),
				gt(Session.lastSeen, dateNow - THREE_DAYS_IN_MS),
				gt(Session.createdAt, dateNow - THIRTY_DAYS_IN_MS)
			)
		)
		.limit(1);

	const userInfo = user.length > 0 ? { id: user[0].userId } : null;

	if (!userInfo) {
		event.cookies.delete('session', {
			path: '/'
		});

		return;
	}

	if (user[0].lastSeen + THIRTY_MINUTES_IN_MS < dateNow) {
		const newSessionToken = generateSessionToken();

		const result = await db
			.update(Session)
			.set({
				sessionKey: hashSessionToken(newSessionToken),
				lastSeen: dateNow
			})
			.where(eq(Session.sessionKey, hashSessionToken(session)));

		if (result.changes > 0) {
			event.cookies.set('session', newSessionToken, {
				path: '/',
				httpOnly: true,
				sameSite: 'strict',
				secure: !dev,
				maxAge: THREE_DAYS_IN_S
			});
		}
	}

	event.locals.user = userInfo;
}
