import { fail } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';
import { createPocketBaseInstance } from '$lib/server/pb';
import { logger } from '$lib/logger';
import { checkRateLimit } from '$lib/server/rateLimit';

export const actions = {
	default: async ({ request, getClientAddress }: any) => {
		const clientIp = getClientAddress();
		const rateLimitKey = `forgot-password:${clientIp}`;

		// Rate limit: 3 requests per 15 minutes per IP
		const rateLimit = checkRateLimit(rateLimitKey, { max: 3, windowMs: 15 * 60 * 1000 });
		if (rateLimit.limited) {
			logger.warn(`Rate limit exceeded for forgot-password from ${clientIp}`);
			return fail(429, {
				error: 'Too many requests. Please try again later.'
			});
		}

		const formData = await request.formData();
		const email = formData.get('email') as string;

		if (!email || !email.includes('@')) {
			return fail(400, {
				error: 'Please provide a valid email address.'
			});
		}

		const pb = createPocketBaseInstance();

		try {
			await pb.collection('users').requestPasswordReset(email);
			logger.debug(`Password reset requested for ${email}`);

			return {
				success: true
			};
		} catch (error) {
			logger.error('Password reset request error:', error);

			// Don't reveal if email exists or not for security
			// Always return success to prevent user enumeration
			return {
				success: true
			};
		}
	}
};
