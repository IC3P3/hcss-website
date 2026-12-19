import { PageContent, Subpage } from './models/PageContent';
import { Session, User } from './models/User';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { DATABASE_URL } from '$app/env/private';
import { Event } from './models/Event';
import { Media } from './models/Media';

if (!DATABASE_URL) throw new Error('DATABASE_URL is not set');

const client = new Database(DATABASE_URL);

export const db = drizzle(client, {
	schema: {
		Media,
		Event,
		PageContent,
		Subpage,
		Session,
		User
	}
});
