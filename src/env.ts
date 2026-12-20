import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	UPLOAD_PATH: { schema: (input) => input ?? 'upload' },
	HOST_URL: { schema: (input) => input ?? '' },
	PUBLIC_UMAMI_SRC: { public: true, schema: (input) => input },
	PUBLIC_UMAMI_WEBSITE_ID: { public: true, schema: (input) => input },
	DATABASE_URL: {
		schema: (input) => {
			if (!input) throw new Error('DATABASE_URL is not set');
			return input;
		}
	}
});
