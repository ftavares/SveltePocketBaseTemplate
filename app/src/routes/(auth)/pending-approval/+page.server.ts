import { redirect } from '@sveltejs/kit';
import { getUserApprovalStatus } from '$lib/server/approvalSystem';

export const load = async ({ locals }: any) => {
	// Check if user is authenticated
	if (!locals.pb?.authStore.isValid) {
		redirect(302, '/auth');
	}

	const userId = locals.pb.authStore.model.id;
	const email = locals.pb.authStore.model.email;

	try {
		const status = await getUserApprovalStatus(userId);

		// If approved, redirect to account
		if (status.approved && status.verified) {
			redirect(302, '/account');
		}

		return {
			email,
			status
		};
	} catch (error) {
		return {
			email,
			status: {
				approved: false,
				approvedAt: null,
				approvedBy: null,
				rejectionReason: null,
				verified: false
			},
			error: 'Failed to load approval status'
		};
	}
};

export const actions = {
	signOut: async ({ locals, cookies }: any) => {
		// Sign out the user
		locals.pb?.authStore.clear();

		// Clear auth cookie
		cookies.delete('pb_auth', { path: '/' });

		redirect(302, '/auth');
	}
};
