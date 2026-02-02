import { describe, it, expect } from 'vitest';
import { validateEnv, env } from './env';

describe('validateEnv', () => {
	it('should validate environment variables', () => {
		const result = validateEnv();
		expect(result).toBeDefined();
		expect(result.POCKETBASE_URL).toBeDefined();
	});

	it('should have POCKETBASE_URL defined', () => {
		expect(env.POCKETBASE_URL).toBeDefined();
		expect(typeof env.POCKETBASE_URL).toBe('string');
	});

	it('should have NODE_ENV defined', () => {
		expect(env.NODE_ENV).toBeDefined();
		expect(['development', 'production', 'test']).toContain(env.NODE_ENV);
	});
});
