import type PocketBase from 'pocketbase';
import { logger } from '$lib/logger';

/**
 * Session management utilities for PocketBase authentication
 */

const TOKEN_REFRESH_THRESHOLD = 5 * 60 * 1000; // 5 minutes before expiry

/**
 * Check if the auth token is about to expire and refresh if needed
 * @param pb PocketBase instance
 * @returns true if token was refreshed, false otherwise
 */
export async function refreshTokenIfNeeded(pb: PocketBase): Promise<boolean> {
	if (!pb.authStore.isValid) {
		logger.debug('Auth store not valid, skipping refresh');
		return false;
	}

	const token = pb.authStore.token;
	if (!token) {
		logger.debug('No token found, skipping refresh');
		return false;
	}

	try {
		// Decode JWT to get expiry
		const payload = JSON.parse(atob(token.split('.')[1]));
		const expiryTime = payload.exp * 1000; // Convert to milliseconds
		const now = Date.now();
		const timeUntilExpiry = expiryTime - now;

		logger.debug(`Token expiry check: ${timeUntilExpiry}ms until expiry`);

		// Refresh if token expires in less than threshold
		if (timeUntilExpiry < TOKEN_REFRESH_THRESHOLD) {
			logger.debug('Token approaching expiry, refreshing...');
			await pb.collection('users').authRefresh();
			logger.debug('Token refreshed successfully');
			return true;
		}

		return false;
	} catch (error) {
		logger.error('Error refreshing token:', error);
		return false;
	}
}

/**
 * Get the session timeout warning threshold in milliseconds
 * @returns Milliseconds before expiry to show warning
 */
export function getSessionWarningThreshold(): number {
	return 15 * 60 * 1000; // 15 minutes
}

/**
 * Calculate remaining session time
 * @param pb PocketBase instance
 * @returns Milliseconds until session expires, or 0 if invalid
 */
export function getSessionTimeRemaining(pb: PocketBase): number {
	if (!pb.authStore.isValid || !pb.authStore.token) {
		return 0;
	}

	try {
		const payload = JSON.parse(atob(pb.authStore.token.split('.')[1]));
		const expiryTime = payload.exp * 1000;
		const now = Date.now();
		return Math.max(0, expiryTime - now);
	} catch {
		return 0;
	}
}
