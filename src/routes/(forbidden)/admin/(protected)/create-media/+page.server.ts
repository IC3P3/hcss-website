import { UPLOAD_PATH } from '$app/env/private';
import { ALLOWED_IMAGE_TYPES } from '#lib/utils/media.ts';
import { db } from '#lib/server/db.ts';
import { Media } from '#lib/server/models/Media.ts';
import { HTTP_STATUS_CODES } from '#lib/server/utils/constants.ts';
import { logger } from '#lib/server/utils/logger.ts';
import { fail, type Actions } from '@sveltejs/kit';
import { mkdir, unlink, writeFile } from 'fs/promises';
import { join, resolve } from 'path';
import type { PageServerLoad } from './$types';
import { Event } from '#lib/server/models/Event.ts';
import sharp from 'sharp';

const ALLOWED_TYPES = new Set<string>(ALLOWED_IMAGE_TYPES);
const MAX_PIXELS = 100_000_000;

export const load: PageServerLoad = async () => {
	const events = await db
		.select({
			id: Event.id,
			title: Event.title,
			date: Event.time
		})
		.from(Event);

	return { events };
};

export const actions = {
	default: async ({ request }) => {
		const data = await request.formData();
		const title = data.get('title')?.toString();
		if (!title) {
			return fail(HTTP_STATUS_CODES.badRequest, { error: 'Kein Titel angegeben!' });
		}

		const description = data.get('description')?.toString() || null;

		const NUMBER_OF_UUID_CHARS = 8;
		const slug = `${Date.now()}-${crypto.randomUUID().slice(0, NUMBER_OF_UUID_CHARS)}`;

		const file = data.get('media');
		if (!(file instanceof File) || file.size === 0) {
			return fail(HTTP_STATUS_CODES.notFound, { error: 'Kein Medium gefunden!' });
		}
		const filepath = await uploadFile(file);
		if (!filepath) {
			return fail(HTTP_STATUS_CODES.unsupportedMediaType, {
				error: 'Das Bild hat den falschen Datentypen!'
			});
		}

		const eventId = data.get('event')?.toString();
		let eventInt: number | null = null;
		if (eventId) {
			eventInt = parseInt(eventId, 10);
			if (Number.isNaN(eventInt)) {
				return fail(HTTP_STATUS_CODES.notFound, {
					error: 'Veranstaltung konnte nicht erkannt werden!'
				});
			}
		}

		try {
			await db
				.insert(Media)
				.values({ title, description, slug, path: filepath, eventId: eventInt });
		} catch (e) {
			await unlink(resolve(UPLOAD_PATH, filepath)).catch((err) =>
				logger.error('Orphaned upload: cleanup after failed insert did not delete file', {
					path: filepath,
					error: String(err)
				})
			);

			throw e;
		}

		logger.info('Media created', { title, path: filepath, eventId: eventInt });
		return { success: 'Das Medium wurde hochgeladen.' };
	}
} satisfies Actions;

async function uploadFile(file: File): Promise<string | null> {
	if (!ALLOWED_TYPES.has(file.type)) return null;

	let buffer = Buffer.from(await file.arrayBuffer());

	try {
		buffer = await sharp(buffer, { limitInputPixels: MAX_PIXELS })
			.webp({ nearLossless: true })
			.toBuffer();
	} catch {
		return null;
	}

	const filename = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}.webp`;

	const uploadDir = resolve(UPLOAD_PATH);
	await mkdir(uploadDir, { recursive: true });

	const filepath = join(uploadDir, filename);
	await writeFile(filepath, buffer);

	return filename;
}
