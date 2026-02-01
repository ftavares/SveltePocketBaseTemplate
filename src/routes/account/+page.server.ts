import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { createPocketBaseInstance, getUserFromPB } from '$lib/server/pb';

export const load: PageServerLoad = async ({ request }) => {
	const pb = createPocketBaseInstance();
	const cookie = request.headers.get('cookie') ?? '';
	pb.authStore.loadFromCookie(cookie);

	if (!pb.authStore.isValid) {
		return redirect(302, '/auth');
	}

	const user = getUserFromPB(pb);
	if (!user) {
		return error(500, 'Failed to load user information');
	}

	return {
		user
	};
};
