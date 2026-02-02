import PocketBase from 'pocketbase';
import type { AuthModel } from 'pocketbase';
import { env } from '$lib/env';

/**
 * Creates a new PocketBase instance
 * @returns PocketBase client instance
 */
export function createPocketBaseInstance(): PocketBase {
	return new PocketBase(env.POCKETBASE_URL);
}

/**
 * Extracts user information from PocketBase auth store
 * @param pb - PocketBase instance with valid auth
 * @returns User data or null if not authenticated
 */
export function getUserFromPB(pb: PocketBase): AuthModel | null {
	if (!pb.authStore.isValid) {
		return null;
	}

	return pb.authStore.model;
}

/**
 * Serializes PocketBase auth store to a cookie string
 * @param pb - PocketBase instance
 * @returns Cookie string
 */
export function serializeAuthCookie(pb: PocketBase): string {
	return pb.authStore.exportToCookie({ httpOnly: false });
}
