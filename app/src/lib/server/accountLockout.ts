import { logger } from '$lib/logger';

/**
 * Account lockout management for failed login attempts
 */

interface LockoutRecord {
	failedAttempts: number;
	lockedUntil: number | null;
	lastAttempt: number;
}

// In-memory store for lockout tracking
// In production, consider using Redis or database
const lockoutStore = new Map<string, LockoutRecord>();

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION = 30 * 60 * 1000; // 30 minutes
const ATTEMPT_WINDOW = 15 * 60 * 1000; // 15 minutes

/**
 * Clean up expired lockout records periodically
 */
setInterval(
	() => {
		const now = Date.now();
		for (const [key, record] of lockoutStore.entries()) {
			// Remove if lockout expired and no recent attempts
			if (
				record.lockedUntil &&
				record.lockedUntil < now &&
				now - record.lastAttempt > ATTEMPT_WINDOW
			) {
				lockoutStore.delete(key);
			}
			// Remove if no attempts in the window
			if (!record.lockedUntil && now - record.lastAttempt > ATTEMPT_WINDOW) {
				lockoutStore.delete(key);
			}
		}
		logger.debug(`Lockout cleanup: ${lockoutStore.size} records remaining`);
	},
	5 * 60 * 1000
); // Clean every 5 minutes

/**
 * Check if an account is locked
 * @param email User's email address
 * @returns Object with locked status and remaining time
 */
export function checkAccountLock(email: string): {
	locked: boolean;
	remainingTime: number;
	attempts: number;
} {
	const record = lockoutStore.get(email.toLowerCase());

	if (!record) {
		return { locked: false, remainingTime: 0, attempts: 0 };
	}

	const now = Date.now();

	// Check if still locked
	if (record.lockedUntil && record.lockedUntil > now) {
		return {
			locked: true,
			remainingTime: record.lockedUntil - now,
			attempts: record.failedAttempts
		};
	}

	// Lockout expired, reset
	if (record.lockedUntil && record.lockedUntil <= now) {
		lockoutStore.delete(email.toLowerCase());
		return { locked: false, remainingTime: 0, attempts: 0 };
	}

	return {
		locked: false,
		remainingTime: 0,
		attempts: record.failedAttempts
	};
}

/**
 * Record a failed login attempt
 * @param email User's email address
 * @returns Object with locked status and remaining time
 */
export function recordFailedAttempt(email: string): {
	locked: boolean;
	remainingTime: number;
	attempts: number;
} {
	const emailKey = email.toLowerCase();
	const now = Date.now();
	const record = lockoutStore.get(emailKey) || {
		failedAttempts: 0,
		lockedUntil: null,
		lastAttempt: now
	};

	// Reset if outside attempt window
	if (now - record.lastAttempt > ATTEMPT_WINDOW) {
		record.failedAttempts = 0;
	}

	record.failedAttempts += 1;
	record.lastAttempt = now;

	// Lock account if max attempts reached
	if (record.failedAttempts >= MAX_FAILED_ATTEMPTS) {
		record.lockedUntil = now + LOCKOUT_DURATION;
		logger.warn(`Account locked for ${email}: ${record.failedAttempts} failed attempts`);
	}

	lockoutStore.set(emailKey, record);

	return {
		locked: record.lockedUntil !== null && record.lockedUntil > now,
		remainingTime: record.lockedUntil ? Math.max(0, record.lockedUntil - now) : 0,
		attempts: record.failedAttempts
	};
}

/**
 * Reset failed attempts on successful login
 * @param email User's email address
 */
export function resetAccountLock(email: string): void {
	lockoutStore.delete(email.toLowerCase());
	logger.debug(`Account lock reset for ${email}`);
}

/**
 * Get formatted time remaining for lockout
 * @param milliseconds Time in milliseconds
 * @returns Formatted string (e.g., "15 minutes")
 */
export function formatLockoutTime(milliseconds: number): string {
	const minutes = Math.ceil(milliseconds / 60000);
	if (minutes < 60) {
		return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
	}
	const hours = Math.ceil(minutes / 60);
	return `${hours} hour${hours !== 1 ? 's' : ''}`;
}
