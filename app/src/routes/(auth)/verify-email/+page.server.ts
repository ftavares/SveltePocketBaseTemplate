import { fail } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';
import { createPocketBaseInstance } from '$lib/server/pb';
import { logger } from '$lib/logger';

export const actions = {
	default: async ({ locals }: any) => {
		if (!locals.user) {
			return fail(401, {
				error: 'You must be logged in to resend verification email.'
			});
		}

		const pb = createPocketBaseInstance();

		try {
			await pb.collection('users').requestVerification(locals.user.email);
			logger.debug(`Verification email sent to ${locals.user.email}`);

			return {
				success: true
			};
		} catch (error) {
			logger.error('Error sending verification email:', error);
			return fail(500, {
				error: 'Failed to send verification email. Please try again later.'
			});
		}
	}
};
