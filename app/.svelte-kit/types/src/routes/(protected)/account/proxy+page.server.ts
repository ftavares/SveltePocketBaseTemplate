// @ts-nocheck
import type { PageServerLoad, Actions } from './$types';
import { fail, redirect } from '@sveltejs/kit';

export const load = async ({ parent }: Parameters<PageServerLoad>[0]) => {
	const data = await parent();
	return {
		user: data.user
	};
};

export const actions = {
	logout: async ({ cookies, locals }: import('./$types').RequestEvent) => {
		cookies.delete('pb_auth', { path: '/' });
		
		if (locals.pb) {
			locals.pb.authStore.clear();
		}

		redirect(303, '/auth');
	}
};
;null as any as Actions;