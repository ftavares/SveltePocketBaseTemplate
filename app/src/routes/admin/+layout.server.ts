import { redirect } from '@sveltejs/kit';
import { isUserAdmin } from '$lib/server/roleCheck';

export const load = async ({ locals }: any) => {
	// Check if user is authenticated
	if (!locals.pb?.authStore.isValid) {
		redirect(302, '/auth');
	}

	const userId = locals.pb.authStore.model?.id;

	// Check if user has admin role
	try {
		const isAdmin = await isUserAdmin(userId);
		if (!isAdmin) {
			redirect(302, '/account');
		}

		return {
			adminEmail: locals.pb.authStore.model.email,
			isAdmin: true
		};
	} catch (error) {
		redirect(302, '/account');
	}
};
