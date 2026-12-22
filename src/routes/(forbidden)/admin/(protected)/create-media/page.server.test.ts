import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { readdir, rm } from 'fs/promises';
import sharp from 'sharp';
import { db } from '#lib/server/db.ts';
import { Media } from '#lib/server/models/Media.ts';
import { migrateTestDb } from '#lib/server/test-helpers.ts';
import { HTTP_STATUS_CODES } from '#lib/server/utils/constants.ts';
import { actions } from './+page.server';

// db.ts already reads $app/env/private during the static imports above, so
// UPLOAD_PATH has to be set before any of them run.
const uploadDir = await vi.hoisted(async () => {
	const { mkdtempSync } = await import('fs');
	const { tmpdir } = await import('os');
	const { join } = await import('path');
	const dir = mkdtempSync(join(tmpdir(), 'hcss-upload-test-'));
	process.env.UPLOAD_PATH = dir;
	return dir;
});

type CreateMediaEvent = Parameters<typeof actions.default>[0];

migrateTestDb();

beforeEach(async () => {
	await db.delete(Media);
	await rm(uploadDir, { recursive: true, force: true });
});

afterAll(async () => {
	await rm(uploadDir, { recursive: true, force: true });
});

function uploadEvent(file: File) {
	const body = new FormData();
	body.append('title', 'Testbild');
	body.append('media', file);
	return {
		request: new Request('http://localhost/', { method: 'POST', body })
	} as unknown as CreateMediaEvent;
}

function uploadedFiles() {
	return readdir(uploadDir).catch((): string[] => []);
}

describe('create media', () => {
	it('converts a valid image to webp and stores it', async () => {
		const png = await sharp({
			create: { width: 2, height: 2, channels: 3, background: '#ff0000' }
		})
			.png()
			.toBuffer();

		const result = await actions.default(
			uploadEvent(new File([png], 'bild.png', { type: 'image/png' }))
		);

		expect(result).toHaveProperty('success');
		const files = await uploadedFiles();
		expect(files).toHaveLength(1);
		expect(files[0]).toMatch(/\.webp$/);
		expect(await db.select().from(Media)).toHaveLength(1);
	});

	it('rejects a type outside the allowlist', async () => {
		const file = new File(['GIF89a'], 'bild.gif', { type: 'image/gif' });

		await expect(actions.default(uploadEvent(file))).resolves.toMatchObject({
			status: HTTP_STATUS_CODES.unsupportedMediaType
		});
		expect(await uploadedFiles()).toEqual([]);
		expect(await db.select().from(Media)).toEqual([]);
	});

	it('rejects a file sharp cannot decode', async () => {
		const file = new File(['not an image'], 'kaputt.png', { type: 'image/png' });

		await expect(actions.default(uploadEvent(file))).resolves.toMatchObject({
			status: HTTP_STATUS_CODES.unsupportedMediaType
		});
		expect(await uploadedFiles()).toEqual([]);
		expect(await db.select().from(Media)).toEqual([]);
	});
});
