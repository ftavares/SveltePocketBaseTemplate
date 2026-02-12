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
	role: string[];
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

export interface UpdateUserDetailsInput {
	name: string;
	role: Array<'user' | 'admin'>;
	status: 'active' | 'locked' | 'deleted';
	approved: boolean;
	verified: boolean;
	rejectionReason?: string;
	password?: string;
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
			const roleValue = filters.role.replace(/"/g, '\\"');
			const roleJsonToken = `\\"${roleValue}\\"`;
			filterParts.push(
				`(role ?= "${roleValue}" || role = "${roleValue}" || role ~ "${roleJsonToken}")`
			);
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
	roles: Array<'user' | 'admin'>,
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
			role: roles,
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
				role: roles,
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
	newRoles: Array<'user' | 'admin'>,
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
			role: newRoles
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
				newRole: newRoles
			}
		});

		logger.info(`Admin ${adminId} changed role for user ${targetUserId} to ${newRoles.join(',')}`);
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
 * Update user details except email
 */
export async function updateUserDetails(
	targetUserId: string,
	data: UpdateUserDetailsInput,
	adminId: string,
	ipAddress: string
): Promise<void> {
	if (targetUserId === adminId) {
		throw new Error('Cannot modify your own account');
	}

	try {
		const pb = createPocketBaseInstance();
		const userAccess = await pb
			.collection('user_access')
			.getFirstListItem(`user="${targetUserId}"`);

		const passwordValue = data.password?.trim() || '';
		const userUpdateData = {
			name: data.name,
			verified: data.verified,
			...(passwordValue
				? {
						password: passwordValue,
						passwordConfirm: passwordValue
					}
				: {})
		};

		const trimmedReason = data.rejectionReason?.trim() || '';
		const approvalUpdate = data.approved
			? {
					approved: true,
					approvedAt: new Date().toISOString(),
					approvedBy: adminId,
					rejectionReason: null
				}
			: {
					approved: false,
					approvedAt: null,
					approvedBy: null,
					rejectionReason: trimmedReason || null
				};

		const accessUpdateData = {
			role: data.role,
			status: data.status,
			...approvalUpdate
		};

		await pb.collection('users').update(targetUserId, userUpdateData);
		await pb.collection('user_access').update(userAccess.id, accessUpdateData);

		logAuditEvent({
			eventType: 'user_updated' as AuditEventType,
			userId: adminId,
			ipAddress,
			success: true,
			metadata: {
				targetUserId,
				updatedName: data.name,
				updatedRole: data.role,
				updatedStatus: data.status,
				updatedApproved: data.approved,
				updatedVerified: data.verified,
				passwordUpdated: Boolean(passwordValue)
			}
		});

		logger.info(`Admin ${adminId} updated user ${targetUserId}`);
	} catch (error) {
		logger.error('Error updating user details:', error);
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
