import { defineEnvVars } from '@sveltejs/kit/env';

// @migration-task Review dynamic environment variables. They accept missing values (`undefined`), add stricter validation where a value is required.
export const variables = defineEnvVars({
	UPLOAD_PATH: { schema: (input) => input },
	HOST_URL: { schema: (input) => input },
	PUBLIC_UMAMI_SRC: { public: true, schema: (input) => input },
	PUBLIC_UMAMI_WEBSITE_ID: { public: true, schema: (input) => input },
	DATABASE_URL: { schema: (input) => input }
});
