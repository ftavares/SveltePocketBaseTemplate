import { fail, redirect } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';
import { createPocketBaseInstance } from '$lib/server/pb';
import { logger } from '$lib/logger';
import { z } from 'zod';

export const load = async ({ url }: any) => {
	const token = url.searchParams.get('token');

	if (!token) {
		redirect(302, '/auth');
	}

	return {
		token
	};
};

export const actions = {
	default: async ({ request, url }: any) => {
		const token = url.searchParams.get('token');

		if (!token) {
			return fail(400, {
				error: 'Invalid or missing reset token.'
			});
		}

		const formData = await request.formData();
		const password = formData.get('password') as string;
		const passwordConfirm = formData.get('passwordConfirm') as string;

		// Validate password
		const passwordSchema = z
			.object({
				password: z
					.string()
					.min(8, 'Password must be at least 8 characters')
					.regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
					.regex(/[a-z]/, 'Password must contain at least one lowercase letter')
					.regex(/[0-9]/, 'Password must contain at least one number'),
				passwordConfirm: z.string()
			})
			.refine((data) => data.password === data.passwordConfirm, {
				message: 'Passwords do not match',
				path: ['passwordConfirm']
			});

		const validation = passwordSchema.safeParse({ password, passwordConfirm });

		if (!validation.success) {
			const errors = validation.error.flatten();
			return fail(400, {
				errors: errors.fieldErrors
			});
		}

		const pb = createPocketBaseInstance();

		try {
			await pb.collection('users').confirmPasswordReset(token, password, passwordConfirm);
			logger.debug('Password reset confirmed successfully');

			redirect(303, '/auth?reset=success');
		} catch (error) {
			logger.error('Password reset confirmation error:', error);
			return fail(400, {
				error: 'Invalid or expired reset token. Please request a new password reset.'
			});
		}
	}
};
