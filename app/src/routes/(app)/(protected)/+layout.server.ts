import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { getUserFromPB } from '$lib/server/pb';

export const load: LayoutServerLoad = async ({ locals }) => {
	// Reuse PocketBase instance from hooks
	if (!locals.pb?.authStore.isValid) {
		redirect(302, '/auth');
	}

	const user = getUserFromPB(locals.pb);

	return {
		user
	};
};
