import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { getUserFromPB } from '$lib/server/pb';
import { isUserAdmin } from '$lib/server/roleCheck';

export const load: LayoutServerLoad = async ({ locals }) => {
	// Reuse PocketBase instance from hooks
	if (!locals.pb?.authStore.isValid) {
		redirect(302, '/auth');
	}

	const user = getUserFromPB(locals.pb);
	const isAdmin = user ? await isUserAdmin(user.id) : false;

	return {
		user,
		isAdmin
	};
};
