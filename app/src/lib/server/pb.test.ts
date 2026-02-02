import { describe, it, expect, beforeEach } from 'vitest';
import { createPocketBaseInstance, getUserFromPB, serializeAuthCookie } from './pb';

describe('createPocketBaseInstance', () => {
	it('should create a PocketBase instance', () => {
		const pb = createPocketBaseInstance();
		expect(pb).toBeDefined();
		expect(pb.authStore).toBeDefined();
	});

	it('should use env POCKETBASE_URL', () => {
		const pb = createPocketBaseInstance();
		expect(pb.baseUrl).toBeDefined();
	});
});

describe('getUserFromPB', () => {
	it('should return null if auth is not valid', () => {
		const pb = createPocketBaseInstance();
		const user = getUserFromPB(pb);
		expect(user).toBeNull();
	});

	it('should return user model if auth is valid', () => {
		const pb = createPocketBaseInstance();
		// Mock a valid auth state
		pb.authStore.save('mock-token', { id: '123', email: 'test@example.com' });
		
		const user = getUserFromPB(pb);
		expect(user).toBeDefined();
		expect(user?.id).toBe('123');
		expect(user?.email).toBe('test@example.com');
	});
});

describe('serializeAuthCookie', () => {
	it('should serialize auth store to cookie', () => {
		const pb = createPocketBaseInstance();
		const cookie = serializeAuthCookie(pb);
		expect(typeof cookie).toBe('string');
	});
});
