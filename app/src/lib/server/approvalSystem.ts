import { getUserFromPB } from '$lib/server/pb';
import { createPocketBaseInstance } from './pb';
import { logger } from '$lib/logger';
import { AuditEventType, logAuditEvent } from './auditLog';
import { access } from 'fs';

// const ACCESS_COLLECTION = 'user_access_full';

export interface ApprovalStatus {
	approved: boolean;
	approvedAt: string | null;
	approvedBy: string | null;
	rejectionReason: string | null;
	verified: boolean;
}

export interface PendingApprovalUser {
	id: string;
	email: string;
	created: string;
	verified: boolean;
	rejectionReason: string | null;
	userId: string;
}

interface UserAccessRecord {
	id: string;
	approved?: boolean;
	approvedAt?: string | null;
	approvedBy?: string | null;
	rejectionReason?: string | null;
	role?: string[];
	created?: string;
	expand: {
		user: {
			id: string;
			email: string;
			verified?: boolean;
		};
	};
}

const getAccessRecordByUserId = async (userId: string): Promise<UserAccessRecord | null> => {
	try {
		const pb = createPocketBaseInstance();
		const record = await pb
			.collection('user_access')
			.getFirstListItem<UserAccessRecord>(`user.id = "${userId}"`, { expand: 'user' });

		console.log('Access record for user ', userId, ':', record);
		return record;
	} catch (error) {
		console.log('Error fetching access record for user ', userId, ':', error);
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

export const ensureUserAccessRecord = async (userId: string): Promise<void> => {
	const record = await getAccessRecordByUserId(userId);
	if (record) {
		return;
	}

	const pb = createPocketBaseInstance();
	await pb.collection('user_access').create({
		user: userId,
		approved: false,
		role: ['user']
	});
};

/**
 * Check if a user is approved to access the app
 */
export async function isUserApproved(userId: string): Promise<boolean> {
	try {
		const pb = createPocketBaseInstance();

		const accessRecord = await getAccessRecordByUserId(userId);

		return accessRecord?.expand?.user?.verified === true && accessRecord?.approved === true;
	} catch (error) {
		logger.error('Error checking approval status:', error);
		return false;
	}
}

/**
 * Get user's approval status
 */
export async function getUserApprovalStatus(userId: string): Promise<ApprovalStatus> {
	try {
		const accessRecord = await getAccessRecordByUserId(userId);

		console.log('Approval status for user ', userId, ':', accessRecord);

		return {
			approved: accessRecord?.approved === true,
			approvedAt: accessRecord?.approvedAt || null,
			approvedBy: accessRecord?.approvedBy || null,
			rejectionReason: accessRecord?.rejectionReason || null,
			verified: accessRecord?.expand?.user?.verified === true
		};
	} catch (error) {
		logger.error('Error getting approval status:', error);
		throw error;
	}
}

/**
 * Get all pending approvals (email verified but not approved)
 */
export async function getPendingApprovals(): Promise<PendingApprovalUser[]> {
	try {
		const pb = createPocketBaseInstance();
		const records = await pb.collection('user_access').getFullList<UserAccessRecord>({
			filter: 'approved=false&&user.verified=true',
			expand: 'user',
			sort: 'created'
		});

		return records.map((record) => {
			console.log('Pending approval record:', record.expand.user);
			return {
				id: record.id,
				email: record.expand?.user.email ?? '',
				created: record.created ?? record.created ?? '',
				verified: record.expand?.user.verified === true,
				rejectionReason: record.rejectionReason ?? null,
				userId: record.expand.user.id
			};
		});
	} catch (error) {
		logger.error('Error getting pending approvals:', error);
		throw error;
	}
}

/**
 * Approve a user registration
 */
export async function approveUser(
	userId: string,
	adminId: string,
	ipAddress: string
): Promise<void> {
	try {
		const pb = createPocketBaseInstance();
		const now = new Date().toISOString();
		console.log('Approving user: this ', userId);
		const accessRecord = await getAccessRecordByUserId(userId);
		console.log('Approving user:', userId, ' access record:', accessRecord, ' by admin:', adminId);
		const accessRecordId = accessRecord
			? accessRecord.id
			: (
					await pb.collection('user_access').create({
						user: userId,
						approved: true,
						approvedAt: now,
						approvedBy: adminId,
						rejectionReason: null,
						role: ['user']
					})
				).id;

		await pb.collection('user_access').update(accessRecordId, {
			approved: true,
			approvedAt: now,
			approvedBy: adminId,
			rejectionReason: null
		});

		logger.info(`User ${userId} approved by admin ${adminId}`);
		logAuditEvent({
			eventType: AuditEventType.USER_APPROVED,
			userId,
			ipAddress,
			success: true,
			metadata: { approvedAt: now, adminId }
		});
	} catch (error) {
		logger.error(`Error approving user ${userId}:`, error);
		throw error;
	}
}

/**
 * Reject a user registration
 */
export async function rejectUser(
	userId: string,
	adminId: string,
	reason: string,
	ipAddress: string
): Promise<void> {
	try {
		const pb = createPocketBaseInstance();
		const accessRecord = await getAccessRecordByUserId(userId);
		const accessRecordId = accessRecord
			? accessRecord.id
			: (
					await pb.collection('user_access').create({
						user: userId,
						approved: false,
						approvedAt: null,
						approvedBy: null,
						rejectionReason: reason,
						role: ['user']
					})
				).id;

		await pb.collection('user_access').update(accessRecordId, {
			approved: false,
			rejectionReason: reason,
			approvedAt: null,
			approvedBy: null
		});

		logger.info(`User ${userId} rejected by admin ${adminId}: ${reason}`);
		logAuditEvent({
			eventType: AuditEventType.USER_REJECTED,
			userId,
			ipAddress,
			success: true,
			metadata: { reason, adminId }
		});
	} catch (error) {
		logger.error(`Error rejecting user ${userId}:`, error);
		throw error;
	}
}

/**
 * Send approval notification email to user
 */
export async function sendApprovalEmail(userId: string): Promise<void> {
	try {
		const pb = createPocketBaseInstance();
		const user = await pb.collection('users').getOne(userId);

		// Send custom email via PocketBase mail API
		await pb.send('/api/collections/users/records/' + userId + '/email', {
			subject: 'Your Account Has Been Approved',
			body: `
				<h2>Welcome!</h2>
				<p>Your account has been approved. You can now log in and access the application.</p>
				<p><a href="${process.env.VITE_APP_URL || 'http://localhost:5173'}/auth">Log In</a></p>
			`
		});

		logger.info(`Approval email sent to ${user.email}`);
	} catch (error) {
		logger.error(`Error sending approval email to ${userId}:`, error);
		// Don't throw - approval was successful even if email fails
	}
}

/**
 * Send rejection notification email to user
 */
export async function sendRejectionEmail(userId: string, reason: string): Promise<void> {
	try {
		const pb = createPocketBaseInstance();
		const user = await pb.collection('users').getOne(userId);

		await pb.send('/api/collections/users/records/' + userId + '/email', {
			subject: 'Application Status Update',
			body: `
				<h2>Application Review</h2>
				<p>Thank you for your interest. Unfortunately, your application could not be approved at this time.</p>
				<p><strong>Reason:</strong> ${reason}</p>
				<p>If you have any questions, please contact support.</p>
			`
		});

		logger.info(`Rejection email sent to ${user.email}`);
	} catch (error) {
		logger.error(`Error sending rejection email to ${userId}:`, error);
		// Don't throw - rejection was successful even if email fails
	}
}
