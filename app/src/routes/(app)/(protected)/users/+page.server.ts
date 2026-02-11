import { fail, redirect, error } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';
import { isUserAdmin } from '$lib/server/roleCheck';
import { approveUser, rejectUser } from '$lib/server/approvalSystem';
import {
	getAllUsers,
	createUser,
	updateUserRole,
	updateUserStatus,
	hardDeleteUser
} from '$lib/server/userManagement';
import { logger } from '$lib/logger';
import { z } from 'zod';

const createUserSchema = z.object({
	email: z.string().email('Invalid email address'),
	name: z.string().min(1, 'Name is required'),
	password: z.string().min(8, 'Password must be at least 8 characters'),
	role: z.enum(['user', 'admin'])
});

export const load = async ({ locals, url, getClientAddress }: RequestEvent) => {
	// Check if user is authenticated and is admin
	if (!locals.pb?.authStore.isValid) {
		redirect(302, '/auth');
	}

	const userId = locals.pb.authStore.model?.id;
	if (!userId) {
		return error(401, 'Unauthorized');
	}

	// Check if user has admin role
	const isAdmin = await isUserAdmin(userId);
	if (!isAdmin) {
		logger.warn(
			`Non-admin user ${userId} attempted to access user management from ${getClientAddress()}`
		);
		redirect(302, '/account');
	}

	// Parse URL parameters
	const page = parseInt(url.searchParams.get('page') || '1');
	const perPage = parseInt(url.searchParams.get('perPage') || '10');
	const search = url.searchParams.get('search') || '';
	const roleFilter = url.searchParams.get('role') || '';
	const statusFilter = url.searchParams.get('status') || '';

	// Get users with filters
	try {
		const result = await getAllUsers(page, perPage, {
			search,
			role: roleFilter,
			status: statusFilter
		});

		return {
			users: result.items,
			page: result.page,
			totalPages: result.totalPages,
			totalItems: result.totalItems,
			perPage: result.perPage,
			filters: {
				search,
				role: roleFilter,
				status: statusFilter
			},
			currentUserId: userId
		};
	} catch (error) {
		logger.error('Error loading users:', error);
		return {
			users: [],
			page: 1,
			totalPages: 1,
			totalItems: 0,
			perPage: 10,
			filters: { search: '', role: '', status: '' },
			currentUserId: userId,
			error: 'Failed to load users'
		};
	}
};

export const actions = {
	approve: async ({ request, locals, getClientAddress }: RequestEvent) => {
		const userId = locals.pb?.authStore.model?.id;
		const clientIp = getClientAddress();

		if (!userId) {
			return fail(401, { error: 'Not authenticated' });
		}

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

	reject: async ({ request, locals, getClientAddress }: RequestEvent) => {
		const userId = locals.pb?.authStore.model?.id;
		const clientIp = getClientAddress();

		if (!userId) {
			return fail(401, { error: 'Not authenticated' });
		}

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
	},

	changeRole: async ({ request, locals, getClientAddress }: RequestEvent) => {
		const userId = locals.pb?.authStore.model?.id;
		const clientIp = getClientAddress();

		if (!userId) {
			return fail(401, { error: 'Not authenticated' });
		}

		const isAdmin = await isUserAdmin(userId);
		if (!isAdmin) {
			return fail(403, { error: 'Not authorized' });
		}

		const formData = await request.formData();
		const targetUserId = formData.get('userId') as string;
		const newRole = formData.get('role') as 'user' | 'admin';

		if (!targetUserId || !newRole) {
			return fail(400, { error: 'User ID and role are required' });
		}

		if (targetUserId === userId) {
			return fail(403, { error: 'Cannot modify your own account' });
		}

		try {
			await updateUserRole(targetUserId, newRole, userId, clientIp);
			return { success: true, message: 'User role updated successfully' };
		} catch (error) {
			logger.error('Error changing user role:', error);
			return fail(500, { error: 'Failed to change user role' });
		}
	},

	updateStatus: async ({ request, locals, getClientAddress }: RequestEvent) => {
		const userId = locals.pb?.authStore.model?.id;
		const clientIp = getClientAddress();

		if (!userId) {
			return fail(401, { error: 'Not authenticated' });
		}

		const isAdmin = await isUserAdmin(userId);
		if (!isAdmin) {
			return fail(403, { error: 'Not authorized' });
		}

		const formData = await request.formData();
		const targetUserId = formData.get('userId') as string;
		const newStatus = formData.get('status') as 'active' | 'deleted' | 'locked';

		if (!targetUserId || !newStatus) {
			return fail(400, { error: 'User ID and status are required' });
		}

		if (targetUserId === userId) {
			return fail(403, { error: 'Cannot modify your own account' });
		}

		try {
			await updateUserStatus(targetUserId, newStatus, userId, clientIp);
			return { success: true, message: 'User status updated successfully' };
		} catch (error) {
			logger.error('Error updating user status:', error);
			return fail(500, { error: 'Failed to update user status' });
		}
	},

	hardDelete: async ({ request, locals, getClientAddress }: RequestEvent) => {
		const userId = locals.pb?.authStore.model?.id;
		const clientIp = getClientAddress();

		if (!userId) {
			return fail(401, { error: 'Not authenticated' });
		}

		const isAdmin = await isUserAdmin(userId);
		if (!isAdmin) {
			return fail(403, { error: 'Not authorized' });
		}

		const formData = await request.formData();
		const targetUserId = formData.get('userId') as string;
		const confirmation = formData.get('confirmation') as string;

		if (!targetUserId) {
			return fail(400, { error: 'User ID is required' });
		}

		if (confirmation !== 'DELETE') {
			return fail(400, { error: 'Invalid confirmation. Type DELETE to confirm.' });
		}

		if (targetUserId === userId) {
			return fail(403, { error: 'Cannot delete your own account' });
		}

		try {
			await hardDeleteUser(targetUserId, userId, clientIp);
			return { success: true, message: 'User deleted permanently' };
		} catch (error) {
			logger.error('Error hard deleting user:', error);
			return fail(500, { error: 'Failed to delete user' });
		}
	},

	createUser: async ({ request, locals, getClientAddress }: RequestEvent) => {
		const userId = locals.pb?.authStore.model?.id;
		const clientIp = getClientAddress();

		if (!userId) {
			return fail(401, { error: 'Not authenticated' });
		}

		const isAdmin = await isUserAdmin(userId);
		if (!isAdmin) {
			return fail(403, { error: 'Not authorized' });
		}

		const formData = await request.formData();
		const data = {
			email: formData.get('email') as string,
			name: formData.get('name') as string,
			password: formData.get('password') as string,
			role: formData.get('role') as 'user' | 'admin'
		};

		// Validate input
		const result = createUserSchema.safeParse(data);
		if (!result.success) {
			const errors = result.error.flatten().fieldErrors;
			return fail(400, {
				error: Object.values(errors).flat()[0] || 'Invalid input'
			});
		}

		try {
			await createUser(data.email, data.name, data.password, data.role, userId, clientIp);
			return { success: true, message: 'User created successfully' };
		} catch (error) {
			logger.error('Error creating user:', error);
			const errorMessage = error instanceof Error ? error.message : 'Failed to create user';
			return fail(500, { error: errorMessage });
		}
	}
};
