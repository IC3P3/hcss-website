import { int, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const Session = sqliteTable('Session', {
	id: int().primaryKey({ autoIncrement: true }),
	sessionKey: text().notNull().unique(),
	lastSeen: int().notNull(),
	userId: int()
		.references(() => User.id, { onDelete: 'cascade' })
		.notNull(),
	createdAt: int()
		.notNull()
		.default(0)
		.$defaultFn(() => Date.now())
});

export const User = sqliteTable('User', {
	id: int().primaryKey({ autoIncrement: true }),
	username: text().notNull().unique(),
	passwordHash: text().notNull()
});
