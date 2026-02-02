import { z } from 'zod';

const envSchema = z.object({
	POCKETBASE_URL: z.string().url().default('http://127.0.0.1:8090'),
	NODE_ENV: z.enum(['development', 'production', 'test']).default('development')
});

export type Env = z.infer<typeof envSchema>;

/**
 * Validates and returns environment variables
 * @throws {Error} If required environment variables are missing or invalid
 */
export function validateEnv(): Env {
	try {
		return envSchema.parse({
			POCKETBASE_URL: process.env.POCKETBASE_URL,
			NODE_ENV: process.env.NODE_ENV
		});
	} catch (error) {
		if (error instanceof z.ZodError) {
			const issues = error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
			throw new Error(`Environment validation failed:\n${issues.join('\n')}`);
		}
		throw error;
	}
}

// Validate on module load
export const env = validateEnv();
