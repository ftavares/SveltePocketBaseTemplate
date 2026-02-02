// @ts-nocheck
import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { createPocketBaseInstance, getUserFromPB } from '$lib/server/pb';

export const load = async ({ request, cookies }: Parameters<LayoutServerLoad>[0]) => {
	const pb = createPocketBaseInstance();
	const cookie = cookies.get('pb_auth') ?? '';
	
	pb.authStore.loadFromCookie(cookie);

	if (!pb.authStore.isValid) {
		redirect(302, '/auth');
	}

	const user = getUserFromPB(pb);

	return {
		user
	};
};
