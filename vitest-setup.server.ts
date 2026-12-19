import { vi } from 'vitest';

// Kit's vite plugin inlines .env values into the generated $app/env modules,
// bypassing vitest's `test.env`. Without these mocks, tests would hit the dev
// database and dev environment.
vi.mock('$app/env/private', () => ({
	DATABASE_URL: process.env.DATABASE_URL,
	UPLOAD_PATH: process.env.UPLOAD_PATH,
	HOST_URL: process.env.HOST_URL
}));

vi.mock('$app/env', () => ({ dev: true }));