import { type Actions, redirect } from '@sveltejs/kit';
import { db } from '#lib/server/db.ts';
import { eq } from 'drizzle-orm';
import { Session } from '#lib/server/models/User.ts';
import { HTTP_STATUS_CODES } from '#lib/server/utils/constants.ts';
import { resolve } from '$app/paths';
import { logger } from '#lib/server/utils/logger.ts';
import { hashSessionToken } from '#lib/server/utils/session.ts';

export const load = () => {
	redirect(HTTP_STATUS_CODES.found, resolve('/(public)'));
};

export const actions = {
	default: async ({ cookies }) => {
		const sessionCookie = cookies.get('session');
		if (sessionCookie) {
			await db
				.delete(Session)
				.where(eq(Session.sessionKey, hashSessionToken(sessionCookie)))
				.catch((err) =>
					logger.error('Session delete on logout failed', { error: String(err) })
				);

			cookies.delete('session', {
				path: '/'
			});
		}

		redirect(HTTP_STATUS_CODES.found, resolve('/(public)'));
	}
} satisfies Actions;
