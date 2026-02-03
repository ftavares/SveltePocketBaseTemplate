import { logger } from '$lib/logger';

/**
 * Audit trail logging for security events
 */

export enum AuditEventType {
	SIGNUP = 'signup',
	SIGNIN = 'signin',
	SIGNOUT = 'signout',
	PASSWORD_RESET_REQUEST = 'password_reset_request',
	PASSWORD_RESET_CONFIRM = 'password_reset_confirm',
	EMAIL_VERIFICATION_REQUEST = 'email_verification_request',
	EMAIL_VERIFICATION_CONFIRM = 'email_verification_confirm',
	ACCOUNT_LOCKED = 'account_locked',
	ACCOUNT_UNLOCKED = 'account_unlocked',
	FAILED_LOGIN = 'failed_login',
	RATE_LIMIT_EXCEEDED = 'rate_limit_exceeded',
	TOKEN_REFRESH = 'token_refresh',
	USER_APPROVED = 'user_approved',
	USER_REJECTED = 'user_rejected'
}

export interface AuditEvent {
	timestamp: number;
	eventType: AuditEventType;
	userId?: string;
	email?: string;
	ipAddress: string;
	userAgent?: string;
	success: boolean;
	metadata?: Record<string, unknown>;
}

// In-memory store for audit logs
// In production, use a database or external logging service
const auditLog: AuditEvent[] = [];
const MAX_AUDIT_LOG_SIZE = 10000;

/**
 * Log an audit event
 */
export function logAuditEvent(event: Omit<AuditEvent, 'timestamp'>): void {
	const auditEvent: AuditEvent = {
		timestamp: Date.now(),
		...event
	};

	auditLog.push(auditEvent);

	// Trim log if it exceeds max size
	if (auditLog.length > MAX_AUDIT_LOG_SIZE) {
		auditLog.shift();
	}

	// Log to console in development
	logger.info('AUDIT:', {
		type: auditEvent.eventType,
		email: auditEvent.email,
		ip: auditEvent.ipAddress,
		success: auditEvent.success,
		...(auditEvent.metadata && { metadata: auditEvent.metadata })
	});
}

/**
 * Get audit logs for a specific user
 */
export function getAuditLogsForUser(email: string, limit: number = 50): AuditEvent[] {
	return auditLog
		.filter((event) => event.email === email)
		.slice(-limit)
		.reverse();
}

/**
 * Get audit logs for a specific event type
 */
export function getAuditLogsByType(eventType: AuditEventType, limit: number = 50): AuditEvent[] {
	return auditLog
		.filter((event) => event.eventType === eventType)
		.slice(-limit)
		.reverse();
}

/**
 * Get recent audit logs
 */
export function getRecentAuditLogs(limit: number = 100): AuditEvent[] {
	return auditLog.slice(-limit).reverse();
}

/**
 * Get audit logs within a time range
 */
export function getAuditLogsByTimeRange(startTime: number, endTime: number): AuditEvent[] {
	return auditLog
		.filter((event) => event.timestamp >= startTime && event.timestamp <= endTime)
		.reverse();
}

/**
 * Get failed login attempts for a specific email
 */
export function getFailedLoginAttempts(email: string, windowMs: number = 3600000): AuditEvent[] {
	const cutoffTime = Date.now() - windowMs;
	return auditLog.filter(
		(event) =>
			event.email === email &&
			event.eventType === AuditEventType.FAILED_LOGIN &&
			event.timestamp >= cutoffTime
	);
}

/**
 * Export audit logs as JSON (for backup/compliance)
 */
export function exportAuditLogs(): string {
	return JSON.stringify(auditLog, null, 2);
}

/**
 * Get audit log statistics
 */
export function getAuditStats(): {
	totalEvents: number;
	eventsByType: Record<string, number>;
	successRate: number;
	recentEvents: number;
} {
	const eventsByType: Record<string, number> = {};
	let successCount = 0;
	const oneHourAgo = Date.now() - 3600000;
	let recentEvents = 0;

	for (const event of auditLog) {
		// Count by type
		eventsByType[event.eventType] = (eventsByType[event.eventType] || 0) + 1;

		// Count successes
		if (event.success) {
			successCount++;
		}

		// Count recent events
		if (event.timestamp >= oneHourAgo) {
			recentEvents++;
		}
	}

	return {
		totalEvents: auditLog.length,
		eventsByType,
		successRate: auditLog.length > 0 ? (successCount / auditLog.length) * 100 : 0,
		recentEvents
	};
}
