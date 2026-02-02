/**
 * Simple logger utility with environment-based logging
 */

const isDevelopment = process.env.NODE_ENV === 'development';

export const logger = {
	debug: (...args: any[]) => {
		if (isDevelopment) {
			console.log('[DEBUG]', ...args);
		}
	},

	info: (...args: any[]) => {
		if (isDevelopment) {
			console.log('[INFO]', ...args);
		}
	},

	warn: (...args: any[]) => {
		if (isDevelopment) {
			console.warn('[WARN]', ...args);
		}
	},

	error: (...args: any[]) => {
		if (isDevelopment) {
			console.error('[ERROR]', ...args);
		}
		// In production, you would send to a logging service like Sentry
	}
};
