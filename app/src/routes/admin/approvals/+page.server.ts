import { fail, redirect } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';
import { approveUser, rejectUser, getPendingApprovals } from '$lib/server/approvalSystem';
import { isUserAdmin } from '$lib/server/roleCheck';
import { logger } from '$lib/logger';

export const load = async ({ locals, getClientAddress }: any) => {
	// Check if user is authenticated and is admin
	if (!locals.pb?.authStore.isValid) {
		redirect(302, '/auth');
	}

	const userId = locals.pb.authStore.model.id;

	// Check if user has admin role
	const isAdmin = await isUserAdmin(userId);
	if (!isAdmin) {
		logger.warn(
			`Non-admin user ${userId} attempted to access admin panel from ${getClientAddress()}`
		);
		redirect(302, '/account');
	}

	// Get all pending approvals
	try {
		const pendingApprovals = await getPendingApprovals();
		return {
			pendingApprovals,
			adminEmail: locals.pb.authStore.model.email
		};
	} catch (error) {
		logger.error('Error loading pending approvals:', error);
		return {
			pendingApprovals: [],
			adminEmail: locals.pb.authStore.model.email,
			error: 'Failed to load pending approvals'
		};
	}
};

export const actions = {
	approve: async ({ request, locals, getClientAddress }: any) => {
		const userId = locals.pb?.authStore.model.id;
		const clientIp = getClientAddress();

		if (!userId) {
			return fail(401, { error: 'Not authenticated' });
		}

		// Check admin role
		const isAdmin = await isUserAdmin(userId);
		if (!isAdmin) {
			logger.warn(`Non-admin user ${userId} attempted approval action`);
			return fail(403, { error: 'Not authorized' });
		}

		const formData = await request.formData();
		const targetUserId = formData.get('userId') as string;

		if (!targetUserId) {
			return fail(400, { error: 'User ID is required' });
		}

		try {
			await approveUser(targetUserId, userId, clientIp);
			return { success: true, message: 'User approved successfully' };
		} catch (error) {
			logger.error('Error approving user:', error);
			return fail(500, { error: 'Failed to approve user' });
		}
	},

	reject: async ({ request, locals, getClientAddress }: any) => {
		const userId = locals.pb?.authStore.model.id;
		const clientIp = getClientAddress();

		if (!userId) {
			return fail(401, { error: 'Not authenticated' });
		}

		// Check admin role
		const isAdmin = await isUserAdmin(userId);
		if (!isAdmin) {
			logger.warn(`Non-admin user ${userId} attempted rejection action`);
			return fail(403, { error: 'Not authorized' });
		}

		const formData = await request.formData();
		const targetUserId = formData.get('userId') as string;
		const reason = formData.get('reason') as string;

		if (!targetUserId || !reason) {
			return fail(400, { error: 'User ID and reason are required' });
		}

		try {
			await rejectUser(targetUserId, userId, reason, clientIp);
			return { success: true, message: 'User rejected successfully' };
		} catch (error) {
			logger.error('Error rejecting user:', error);
			return fail(500, { error: 'Failed to reject user' });
		}
	}
};
