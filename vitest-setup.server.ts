import { vi } from 'vitest';

// Kit's vite plugin inlines .env values into the generated $app/env modules,
// bypassing vitest's `test.env`. Without these mocks, tests would hit the dev
// database and dev environment.
vi.mock('$app/env/private', async () => {
	const { variables } = await import('./src/env.ts');

	return Object.fromEntries(
		Object.entries(variables)
			.filter(([, config]) => !config.public)
			.map(([name, config]) => {
				const result = config.schema?.['~standard'].validate(process.env[name]);

				if (!result || result instanceof Promise) return [name, process.env[name]];
				if (result.issues) throw new Error(`${name}: ${result.issues[0].message}`);

				return [name, result.value];
			})
	);
});

vi.mock('$app/env', () => ({ dev: true }));
