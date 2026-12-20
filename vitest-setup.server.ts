import { vi } from 'vitest';

type Result =
	| { value: unknown; issues?: undefined }
	| { issues: readonly { message: string }[] };

type NormalizedConfig = {
	public?: boolean;
	schema?: {
		'~standard': {
			validate: (value: unknown) => Result | Promise<Result>;
		};
	};
};

// Kit's vite plugin inlines .env values into the generated $app/env modules,
// bypassing vitest's `test.env`. Without these mocks, tests would hit the dev
// database and dev environment. The mock reruns the env.ts schemas so defaults
// and validation match the app.
vi.mock('$app/env/private', async () => {
	const { variables } = await import('./src/env.ts');

	return Object.fromEntries(
		(Object.entries(variables) as [string, NormalizedConfig][])
			.filter(([, config]) => !config.public)
			.map(([name, config]) => {
				const result = config.schema?.['~standard'].validate(process.env[name]);

				if (result instanceof Promise)
					throw new Error(`${name}: async schemas aren't supported in the test mock`);
				if (!result) {
					if (process.env[name] === undefined) throw new Error(`${name} is not set`);

					return [name, process.env[name]];
				}
				if (result.issues) throw new Error(`${name}: ${result.issues[0].message}`);

				return [name, result.value];
			})
	);
});

vi.mock('$app/env', () => ({ dev: true }));
