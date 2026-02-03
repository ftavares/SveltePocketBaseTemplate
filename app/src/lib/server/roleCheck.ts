import { createPocketBaseInstance } from './pb';
import { logger } from '$lib/logger';

const ACCESS_COLLECTION = 'user_access';

const getAccessRecordByUserId = async (userId: string) => {
	try {
		const pb = createPocketBaseInstance();
		return await pb.collection(ACCESS_COLLECTION).getFirstListItem(`user = "${userId}"`);
	} catch (error) {
		if (
			error &&
			typeof error === 'object' &&
			'status' in error &&
			(error as { status: number }).status === 404
		) {
			return null;
		}
		throw error;
	}
};

/**
 * Check if a user is an admin
 */
export async function isUserAdmin(userId: string): Promise<boolean> {
	try {
		const accessRecord = await getAccessRecordByUserId(userId);
		return accessRecord?.role.includes('admin') ?? false;
	} catch (error) {
		logger.error('Error checking admin status:', error);
		return false;
	}
}

/**
 * Grant admin role to a user
 */
export async function grantAdminRole(
	userId: string,
	adminId: string,
	ipAddress: string
): Promise<void> {
	try {
		const pb = createPocketBaseInstance();

		// Verify admin is actually an admin
		const requestingUser = await getAccessRecordByUserId(adminId);
		if (!requestingUser || requestingUser.role !== 'admin') {
			throw new Error('Only admins can grant roles');
		}

		const accessRecord = await getAccessRecordByUserId(userId);
		const accessRecordId = accessRecord
			? accessRecord.id
			: (
					await pb.collection(ACCESS_COLLECTION).create({
						user: userId,
						approved: false,
						role: 'admin'
					})
				).id;

		await pb.collection(ACCESS_COLLECTION).update(accessRecordId, {
			role: 'admin'
		});

		logger.info(`Admin role granted to ${userId} by ${adminId}`);
	} catch (error) {
		logger.error(`Error granting admin role:`, error);
		throw error;
	}
}

/**
 * Revoke admin role from a user
 */
export async function revokeAdminRole(userId: string, adminId: string): Promise<void> {
	try {
		const pb = createPocketBaseInstance();

		// Verify admin is actually an admin
		const requestingUser = await getAccessRecordByUserId(adminId);
		if (!requestingUser || requestingUser.role !== 'admin') {
			throw new Error('Only admins can revoke roles');
		}

		// Prevent revoking last admin
		const adminCount = await pb.collection(ACCESS_COLLECTION).getFullList({
			filter: "role = 'admin'"
		});

		const targetAccessRecord = await getAccessRecordByUserId(userId);
		const targetAccessRecordId = targetAccessRecord?.id;

		if (adminCount.length === 1 && adminCount[0].id === targetAccessRecordId) {
			throw new Error('Cannot revoke the last admin');
		}

		if (!targetAccessRecordId) {
			throw new Error('User access record not found');
		}

		await pb.collection(ACCESS_COLLECTION).update(targetAccessRecordId, {
			role: 'user'
		});

		logger.info(`Admin role revoked from ${userId} by ${adminId}`);
	} catch (error) {
		logger.error(`Error revoking admin role:`, error);
		throw error;
	}
}
