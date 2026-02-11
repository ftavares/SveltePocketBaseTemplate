import { createPocketBaseInstance } from './pb';
import { logger } from '$lib/logger';
import { logAuditEvent, AuditEventType } from './auditLog';
import type { ListResult } from 'pocketbase';

export interface UserFilters {
	search?: string;
	role?: string;
	status?: string;
}

export interface UserAccessRecord {
	id: string;
	user: string;
	approved: boolean;
	approvedAt: string | null;
	approvedBy: string | null;
	rejectionReason: string | null;
	role: string;
	status: string;
	created: string;
	updated: string;
	expand?: {
		user: {
			id: string;
			email: string;
			name: string;
			verified: boolean;
			created: string;
			updated: string;
		};
		approvedBy?: {
			id: string;
			email: string;
			name: string;
		};
	};
}

/**
 * Get all users with pagination and filtering
 */
export async function getAllUsers(
	page: number = 1,
	perPage: number = 10,
	filters: UserFilters = {}
): Promise<ListResult<UserAccessRecord>> {
	try {
		const pb = createPocketBaseInstance();

		// Build filter expression
		const filterParts: string[] = [];

		if (filters.search) {
			const search = filters.search.replace(/"/g, '\\"');
			filterParts.push(`(user.email~"${search}" || user.name~"${search}" || user~"${search}")`);
		}

		if (filters.role) {
			filterParts.push(`role="${filters.role}"`);
		}

		if (filters.status) {
			filterParts.push(`status="${filters.status}"`);
		}

		const filter = filterParts.join(' && ');

		const result = await pb.collection('user_access').getList<UserAccessRecord>(page, perPage, {
			filter: filter || undefined,
			expand: 'user,approvedBy',
			sort: '-created'
		});

		return result;
	} catch (error) {
		logger.error('Error fetching users:', error);
		throw error;
	}
}

/**
 * Create a new user (both users and user_access records)
 */
export async function createUser(
	email: string,
	name: string,
	password: string,
	role: 'user' | 'admin',
	adminId: string,
	ipAddress: string
): Promise<{ userId: string; userAccessId: string }> {
	try {
		const pb = createPocketBaseInstance();

		// Create users record
		const user = await pb.collection('users').create({
			email,
			password,
			passwordConfirm: password,
			name,
			verified: true // Auto-verify admin-created users
		});

		// Create user_access record
		const userAccess = await pb.collection('user_access').create({
			user: user.id,
			role,
			approved: true, // Auto-approve admin-created users
			approvedBy: adminId,
			approvedAt: new Date().toISOString(),
			status: 'active'
		});

		// Log the action
		logAuditEvent({
			eventType: AuditEventType.SIGNUP,
			userId: adminId,
			email: email,
			ipAddress,
			success: true,
			metadata: {
				createdUserId: user.id,
				createdUserEmail: email,
				role,
				adminCreated: true
			}
		});

		logger.info(`Admin ${adminId} created user ${user.id} (${email})`);

		return {
			userId: user.id,
			userAccessId: userAccess.id
		};
	} catch (error) {
		logger.error('Error creating user:', error);
		throw error;
	}
}

/**
 * Update user role
 */
export async function updateUserRole(
	targetUserId: string,
	newRole: 'user' | 'admin',
	adminId: string,
	ipAddress: string
): Promise<void> {
	// Prevent self-modification
	if (targetUserId === adminId) {
		throw new Error('Cannot modify your own account');
	}

	try {
		const pb = createPocketBaseInstance();

		// Get user_access record
		const userAccess = await pb
			.collection('user_access')
			.getFirstListItem(`user="${targetUserId}"`);

		// Update role
		await pb.collection('user_access').update(userAccess.id, {
			role: newRole
		});

		// Log the action
		logAuditEvent({
			eventType: 'user_role_changed' as AuditEventType,
			userId: adminId,
			ipAddress,
			success: true,
			metadata: {
				targetUserId,
				oldRole: userAccess.role,
				newRole
			}
		});

		logger.info(`Admin ${adminId} changed role for user ${targetUserId} to ${newRole}`);
	} catch (error) {
		logger.error('Error updating user role:', error);
		throw error;
	}
}

/**
 * Update user status
 */
export async function updateUserStatus(
	targetUserId: string,
	newStatus: 'active' | 'deleted' | 'locked',
	adminId: string,
	ipAddress: string
): Promise<void> {
	// Prevent self-modification
	if (targetUserId === adminId) {
		throw new Error('Cannot modify your own account');
	}

	try {
		const pb = createPocketBaseInstance();

		// Get user_access record
		const userAccess = await pb
			.collection('user_access')
			.getFirstListItem(`user="${targetUserId}"`);

		// Update status
		await pb.collection('user_access').update(userAccess.id, {
			status: newStatus
		});

		// Log the action
		logAuditEvent({
			eventType: 'user_status_changed' as AuditEventType,
			userId: adminId,
			ipAddress,
			success: true,
			metadata: {
				targetUserId,
				oldStatus: userAccess.status,
				newStatus
			}
		});

		logger.info(`Admin ${adminId} changed status for user ${targetUserId} to ${newStatus}`);
	} catch (error) {
		logger.error('Error updating user status:', error);
		throw error;
	}
}

/**
 * Hard delete a user (both user_access and users records)
 */
export async function hardDeleteUser(
	targetUserId: string,
	adminId: string,
	ipAddress: string
): Promise<void> {
	// Prevent self-deletion
	if (targetUserId === adminId) {
		throw new Error('Cannot delete your own account');
	}

	try {
		const pb = createPocketBaseInstance();

		// Get user details before deletion for logging
		const user = await pb.collection('users').getOne(targetUserId);
		const userAccess = await pb
			.collection('user_access')
			.getFirstListItem(`user="${targetUserId}"`);

		// Delete user_access record first (has foreign key to users)
		await pb.collection('user_access').delete(userAccess.id);

		// Delete users record
		await pb.collection('users').delete(targetUserId);

		// Log the action
		logAuditEvent({
			eventType: 'user_hard_deleted' as AuditEventType,
			userId: adminId,
			ipAddress,
			success: true,
			metadata: {
				deletedUserId: targetUserId,
				deletedUserEmail: user.email,
				deletedUserName: user.name
			}
		});

		logger.info(`Admin ${adminId} hard deleted user ${targetUserId} (${user.email})`);
	} catch (error) {
		logger.error('Error hard deleting user:', error);
		throw error;
	}
}
