import { beforeEach, describe, expect, it, vi } from 'vitest';
import { hash, verify } from 'argon2';
import { eq } from 'drizzle-orm';
import { db } from '#lib/server/db.ts';
import { Session, User } from '#lib/server/models/User.ts';
import { formRequest, migrateTestDb } from '#lib/server/test-helpers.ts';
import { HTTP_STATUS_CODES } from '#lib/server/utils/constants.ts';
import { hashSessionToken } from '#lib/server/utils/session.ts';
import { actions } from './+page.server';

type ChangePasswordEvent = Parameters<typeof actions.changePassword>[0];
type DeleteAdminEvent = Parameters<typeof actions.deleteAdmin>[0];

const PASSWORD = 'altes-passwort-123';
const NEW_PASSWORD = 'neues-passwort-456';
const CURRENT_SESSION = 'current-session';
const OTHER_SESSION = 'other-session';

let userId = 0;

migrateTestDb();

beforeEach(async () => {
	await db.delete(User);
	const [user] = await db
		.insert(User)
		.values({ username: 'password-test-admin', passwordHash: await hash(PASSWORD) })
		.returning({ id: User.id });
	userId = user.id;
	await db.insert(Session).values([
		{
			sessionKey: hashSessionToken(CURRENT_SESSION),
			lastSeen: Date.now(),
			createdAt: Date.now(),
			userId
		},
		{
			sessionKey: hashSessionToken(OTHER_SESSION),
			lastSeen: Date.now(),
			createdAt: Date.now(),
			userId
		}
	]);
});

function changePasswordEvent(fields: Record<string, string>) {
	return {
		request: formRequest(fields),
		locals: { user: { id: userId } },
		cookies: { get: vi.fn(() => CURRENT_SESSION) }
	} as unknown as ChangePasswordEvent;
}

async function sessionKeys() {
	const rows = await db
		.select({ sessionKey: Session.sessionKey })
		.from(Session)
		.where(eq(Session.userId, userId));
	return rows.map((row) => row.sessionKey);
}

async function storedHash() {
	const [user] = await db
		.select({ passwordHash: User.passwordHash })
		.from(User)
		.where(eq(User.id, userId));
	return user.passwordHash;
}

describe('changePassword', () => {
	it('stores the new password and ends all other sessions', async () => {
		const event = changePasswordEvent({ currentPassword: PASSWORD, newPassword: NEW_PASSWORD });

		await expect(actions.changePassword(event)).resolves.toHaveProperty('success');
		expect(await verify(await storedHash(), NEW_PASSWORD)).toBe(true);
		expect(await sessionKeys()).toEqual([hashSessionToken(CURRENT_SESSION)]);
	});

	it('keeps password and sessions on a wrong current password', async () => {
		const event = changePasswordEvent({ currentPassword: 'falsch', newPassword: NEW_PASSWORD });

		await expect(actions.changePassword(event)).resolves.toMatchObject({
			status: HTTP_STATUS_CODES.badRequest
		});
		expect(await verify(await storedHash(), PASSWORD)).toBe(true);
		expect(await sessionKeys()).toEqual([
			hashSessionToken(CURRENT_SESSION),
			hashSessionToken(OTHER_SESSION)
		]);
	});
});

describe('deleteAdmin', () => {
	it('removes the admin together with all their sessions', async () => {
		const [other] = await db
			.insert(User)
			.values({ username: 'delete-test-admin', passwordHash: await hash(PASSWORD) })
			.returning({ id: User.id });
		await db.insert(Session).values({
			sessionKey: hashSessionToken('to-be-deleted'),
			lastSeen: Date.now(),
			createdAt: Date.now(),
			userId: other.id
		});
		const event = {
			request: formRequest({ id: String(other.id) }),
			locals: { user: { id: userId } }
		} as unknown as DeleteAdminEvent;

		await expect(actions.deleteAdmin(event)).resolves.toHaveProperty('success');
		expect(await db.select().from(User).where(eq(User.id, other.id))).toEqual([]);
		expect(await db.select().from(Session).where(eq(Session.userId, other.id))).toEqual([]);
	});
});
