import { redirect } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';

export const load = async ({ locals }: RequestEvent) => {
	if (locals.pb?.authStore.isValid) {
		redirect(302, '/account');
	} else {
		redirect(302, '/auth');
	}
};
