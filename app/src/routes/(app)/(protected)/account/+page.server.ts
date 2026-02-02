import type { PageServerLoad, Actions } from './$types';
import { fail, redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ parent }) => {
	const data = await parent();
	return {
		user: data.user
	};
};

export const actions: Actions = {
	logout: async ({ cookies, locals }) => {
		cookies.delete('pb_auth', { path: '/' });
		
		if (locals.pb) {
			locals.pb.authStore.clear();
		}

		redirect(303, '/auth');
	}
};
