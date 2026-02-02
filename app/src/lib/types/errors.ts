import { ClientResponseError } from 'pocketbase';

/**
 * Authentication error types
 */
export type AuthError =
	| { type: 'validation'; message: string; field?: string }
	| { type: 'duplicate_email'; message: string }
	| { type: 'invalid_credentials'; message: string }
	| { type: 'network'; message: string }
	| { type: 'server'; message: string }
	| { type: 'unknown'; message: string };

/**
 * Converts a PocketBase error to a typed AuthError
 */
export function toAuthError(error: unknown): AuthError {
	if (error instanceof ClientResponseError) {
		// Handle specific PocketBase error codes
		if (error.status === 400) {
			const message = error.message.toLowerCase();
			if (message.includes('email')) {
				return { type: 'duplicate_email', message: 'Email already exists' };
			}
			if (message.includes('password') || message.includes('credentials')) {
				return { type: 'invalid_credentials', message: 'Invalid email or password' };
			}
			return { type: 'validation', message: error.message };
		}
		if (error.status === 404) {
			return { type: 'invalid_credentials', message: 'Invalid email or password' };
		}
		if (error.status >= 500) {
			return { type: 'server', message: 'Server error. Please try again later.' };
		}
		return { type: 'network', message: 'Network error. Please check your connection.' };
	}

	if (error instanceof Error) {
		return { type: 'unknown', message: error.message };
	}

	return { type: 'unknown', message: 'An unexpected error occurred' };
}

/**
 * Gets a user-friendly error message from an AuthError
 */
export function getErrorMessage(error: AuthError): string {
	return error.message;
}
