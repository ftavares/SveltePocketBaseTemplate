/**
 * Simple in-memory rate limiter
 */

interface RateLimitEntry {
	count: number;
	resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

// Clean up old entries every 5 minutes
setInterval(
	() => {
		const now = Date.now();
		for (const [key, entry] of store.entries()) {
			if (now > entry.resetAt) {
				store.delete(key);
			}
		}
	},
	5 * 60 * 1000
);

export interface RateLimitOptions {
	/** Maximum number of requests allowed in the window */
	max: number;
	/** Time window in milliseconds */
	windowMs: number;
}

export interface RateLimitResult {
	limited: boolean;
	remaining: number;
	resetAt: number;
}

/**
 * Check if a request should be rate limited
 * @param key - Unique identifier for the rate limit (e.g., IP address + endpoint)
 * @param options - Rate limit configuration
 * @returns Rate limit result
 */
export function checkRateLimit(key: string, options: RateLimitOptions): RateLimitResult {
	const now = Date.now();
	const entry = store.get(key);

	// If no entry or window expired, create new entry
	if (!entry || now > entry.resetAt) {
		const newEntry: RateLimitEntry = {
			count: 1,
			resetAt: now + options.windowMs
		};
		store.set(key, newEntry);
		return {
			limited: false,
			remaining: options.max - 1,
			resetAt: newEntry.resetAt
		};
	}

	// Increment count
	entry.count++;

	// Check if limit exceeded
	if (entry.count > options.max) {
		return {
			limited: true,
			remaining: 0,
			resetAt: entry.resetAt
		};
	}

	return {
		limited: false,
		remaining: options.max - entry.count,
		resetAt: entry.resetAt
	};
}

/**
 * Reset rate limit for a key (useful for successful operations)
 */
export function resetRateLimit(key: string): void {
	store.delete(key);
}
