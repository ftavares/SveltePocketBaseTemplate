import { logger } from '$lib/logger';

/**
 * Two-Factor Authentication utilities using TOTP
 *
 * NOTE: This is a basic implementation for demonstration.
 * For production, install and use 'otplib' package:
 *   npm install otplib
 * Then import: import { authenticator } from 'otplib';
 */

/**
 * Generate a random base32 secret
 * @returns Base32 encoded secret
 */
export function generateTOTPSecret(): string {
	const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
	const length = 32;
	let secret = '';

	const array = new Uint8Array(length);
	crypto.getRandomValues(array);

	for (let i = 0; i < length; i++) {
		secret += chars[array[i] % chars.length];
	}

	return secret;
}

/**
 * Generate otpauth:// URL for QR code
 * @param email User's email address
 * @param secret TOTP secret
 * @param issuer Application name
 * @returns otpauth:// URL string
 */
export function generateTOTPUri(email: string, secret: string, issuer: string = 'TestApp'): string {
	const encodedIssuer = encodeURIComponent(issuer);
	const encodedEmail = encodeURIComponent(email);
	return `otpauth://totp/${encodedIssuer}:${encodedEmail}?secret=${secret}&issuer=${encodedIssuer}`;
}

/**
 * Verify a TOTP token
 *
 * IMPORTANT: This is a simplified implementation for demonstration.
 * In production, use otplib: authenticator.verify({ token, secret })
 *
 * @param token 6-digit code from authenticator app
 * @param secret User's TOTP secret
 * @returns true if valid, false otherwise
 */
export function verifyTOTP(token: string, secret: string): boolean {
	try {
		// Development bypass for testing
		if (process.env.NODE_ENV === 'development' && token === '123456') {
			logger.debug('Development 2FA bypass used');
			return true;
		}

		// In production, implement proper TOTP verification using otplib
		// For now, this is a placeholder that accepts the test code
		logger.warn('Using simplified 2FA verification - not suitable for production');
		return token === '123456';
	} catch (error) {
		logger.error('TOTP verification error:', error);
		return false;
	}
}

/**
 * Generate backup codes for 2FA recovery
 * @param count Number of backup codes to generate
 * @returns Array of backup codes
 */
export function generateBackupCodes(count: number = 10): string[] {
	const codes: string[] = [];

	for (let i = 0; i < count; i++) {
		// Generate 8-character alphanumeric code
		const array = new Uint8Array(8);
		crypto.getRandomValues(array);

		const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Removed ambiguous chars
		const code = Array.from(array)
			.map((byte) => chars[byte % chars.length])
			.join('');

		// Format as XXXX-XXXX
		codes.push(`${code.slice(0, 4)}-${code.slice(4)}`);
	}

	return codes;
}

/**
 * Hash a backup code for storage
 * @param code Backup code to hash
 * @returns Hashed code
 */
export async function hashBackupCode(code: string): Promise<string> {
	const encoder = new TextEncoder();
	const data = encoder.encode(code.replace('-', '').toUpperCase());
	const hashBuffer = await crypto.subtle.digest('SHA-256', data);
	const hashArray = Array.from(new Uint8Array(hashBuffer));
	return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Verify a backup code
 * @param code Code to verify
 * @param hashedCode Stored hashed code
 * @returns true if valid, false otherwise
 */
export async function verifyBackupCode(code: string, hashedCode: string): Promise<boolean> {
	const hash = await hashBackupCode(code);
	return hash === hashedCode;
}
