import { describe, it, expect } from 'vitest';
import { signUpSchema, signInSchema } from './auth';

describe('signUpSchema', () => {
	it('should validate valid sign up data', () => {
		const validData = {
			email: 'test@example.com',
			password: 'password123',
			passwordConfirm: 'password123'
		};

		const result = signUpSchema.safeParse(validData);
		expect(result.success).toBe(true);
	});

	it('should reject invalid email', () => {
		const invalidData = {
			email: 'invalid-email',
			password: 'password123',
			passwordConfirm: 'password123'
		};

		const result = signUpSchema.safeParse(invalidData);
		expect(result.success).toBe(false);
	});

	it('should reject password shorter than 8 characters', () => {
		const invalidData = {
			email: 'test@example.com',
			password: 'pass',
			passwordConfirm: 'pass'
		};

		const result = signUpSchema.safeParse(invalidData);
		expect(result.success).toBe(false);
	});

	it('should reject mismatched passwords', () => {
		const invalidData = {
			email: 'test@example.com',
			password: 'password123',
			passwordConfirm: 'password456'
		};

		const result = signUpSchema.safeParse(invalidData);
		expect(result.success).toBe(false);
		if (!result.success) {
			expect(result.error.issues[0].message).toBe('Passwords do not match');
		}
	});
});

describe('signInSchema', () => {
	it('should validate valid sign in data', () => {
		const validData = {
			email: 'test@example.com',
			password: 'password123'
		};

		const result = signInSchema.safeParse(validData);
		expect(result.success).toBe(true);
	});

	it('should reject invalid email', () => {
		const invalidData = {
			email: 'invalid-email',
			password: 'password123'
		};

		const result = signInSchema.safeParse(invalidData);
		expect(result.success).toBe(false);
	});

	it('should reject empty password', () => {
		const invalidData = {
			email: 'test@example.com',
			password: ''
		};

		const result = signInSchema.safeParse(invalidData);
		expect(result.success).toBe(false);
	});
});
