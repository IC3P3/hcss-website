import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdir, rm, writeFile } from 'fs/promises';
import { join } from 'path';
import sharp from 'sharp';
import { db } from '#lib/server/db.ts';
import { Media } from '#lib/server/models/Media.ts';
import { migrateTestDb } from '#lib/server/test-helpers.ts';
import { HTTP_STATUS_CODES } from '#lib/server/utils/constants.ts';
import { actions } from '../../(forbidden)/admin/(protected)/create-media/+page.server';
import { GET } from './+server';

// An absolute path, like /data/upload in production. db.ts reads
// $app/env/private during the static imports above, so it is set first.
const uploadDir = await vi.hoisted(async () => {
	const { mkdtempSync } = await import('fs');
	const { tmpdir } = await import('os');
	const { join } = await import('path');
	const dir = mkdtempSync(join(tmpdir(), 'hcss-serve-test-'));
	process.env.UPLOAD_PATH = dir;
	return dir;
});

type GetEvent = Parameters<typeof GET>[0];
type CreateMediaEvent = Parameters<typeof actions.default>[0];

migrateTestDb();

beforeEach(async () => {
	await db.delete(Media);
	await rm(uploadDir, { recursive: true, force: true });
	await mkdir(uploadDir, { recursive: true });
});

afterAll(async () => {
	await rm(uploadDir, { recursive: true, force: true });
});

function get(filename: string) {
	return GET({ params: { filename } } as unknown as GetEvent);
}

describe('serve upload', () => {
	it('serves a file from the upload directory', async () => {
		await writeFile(join(uploadDir, 'bild.webp'), 'webp-bytes');

		const response = await get('bild.webp');

		expect(response.status).toBe(HTTP_STATUS_CODES.ok);
		expect(response.headers.get('Content-Type')).toBe('image/webp');
		expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
		expect(await response.text()).toBe('webp-bytes');
	});

	it('serves what create-media stored', async () => {
		const png = await sharp({
			create: { width: 2, height: 2, channels: 3, background: '#00ff00' }
		})
			.png()
			.toBuffer();
		const body = new FormData();
		body.append('title', 'Rundreise');
		body.append('media', new File([png], 'bild.png', { type: 'image/png' }));
		await actions.default({
			request: new Request('http://localhost/', { method: 'POST', body })
		} as unknown as CreateMediaEvent);

		const [media] = await db.select({ path: Media.path }).from(Media);
		const response = await get(media.path);

		expect(response.status).toBe(HTTP_STATUS_CODES.ok);
		expect(response.headers.get('Content-Type')).toBe('image/webp');
	});

	it.each(['missing.webp', '../secret.webp', '..'])('returns 404 for %s', async (filename) => {
		await expect(get(filename)).rejects.toMatchObject({ status: HTTP_STATUS_CODES.notFound });
	});
});
