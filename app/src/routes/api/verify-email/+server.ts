import { json } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';
import { createPocketBaseInstance } from '$lib/server/pb';
import { logger } from '$lib/logger';

export const POST = async ({ url }: any) => {
	const token = url.searchParams.get('token');

	if (!token) {
		return json({ error: 'Invalid verification token' }, { status: 400 });
	}

	const pb = createPocketBaseInstance();

	try {
		await pb.collection('users').confirmVerification(token);
		logger.debug('Email verification confirmed');

		return json({
			message: 'Email verified successfully! You can now sign in.'
		});
	} catch (error) {
		logger.error('Email verification error:', error);
		return json(
			{
				error: 'Invalid or expired verification token.'
			},
			{ status: 400 }
		);
	}
};
