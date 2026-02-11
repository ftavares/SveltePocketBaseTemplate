import { fail, redirect } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';
import { signUpSchema, signInSchema } from '$lib/validation/auth';
import { createPocketBaseInstance, serializeAuthCookie } from '$lib/server/pb';
import { logger } from '$lib/logger';
import { toAuthError, getErrorMessage } from '$lib/types/errors';
import { checkRateLimit, resetRateLimit } from '$lib/server/rateLimit';
import {
	checkAccountLock,
	recordFailedAttempt,
	resetAccountLock,
	formatLockoutTime
} from '$lib/server/accountLockout';
import { logAuditEvent, AuditEventType } from '$lib/server/auditLog';
import {
	isUserApproved,
	getUserApprovalStatus,
	ensureUserAccessRecord
} from '$lib/server/approvalSystem';

export const load = async ({ locals }: { locals: App.Locals }) => {
	// Redirect to account if already authenticated
	if (locals.pb?.authStore.isValid) {
		const userId = locals.pb.authStore.model?.id;
		var isApproved = false;
		if (!userId) {
			redirect(302, '/auth');
		}

		try {
			// Check if user is approved
			isApproved = await isUserApproved(userId);
		} catch (error) {
			// Redirect to pending approval if we can't check
			redirect(302, '/pending-approval');
		}

		if (isApproved) {
			logger.debug('User already authenticated and approved, redirecting to /account');
			redirect(302, '/account');
		} else {
			// Unapproved users should go to pending approval page
			logger.debug('User authenticated but not approved, redirecting to /pending-approval');
			redirect(302, '/pending-approval');
		}
	}

	return {
		error: null
	};
};

export const actions = {
	signUp: async ({ request, cookies, getClientAddress }: RequestEvent) => {
		const clientIp = getClientAddress();
		const rateLimitKey = `signup:${clientIp}`;

		// Check rate limit: 5 signups per 15 minutes per IP
		const rateLimit = checkRateLimit(rateLimitKey, { max: 5, windowMs: 15 * 60 * 1000 });
		if (rateLimit.limited) {
			logger.warn(`Rate limit exceeded for signup from ${clientIp}`);
			logAuditEvent({
				eventType: AuditEventType.RATE_LIMIT_EXCEEDED,
				ipAddress: clientIp,
				success: false,
				metadata: { action: 'signup' }
			});
			return fail(429, {
				error: 'Too many signup attempts. Please try again later.'
			});
		}

		const formData = await request.formData();
		const email = formData.get('email') as string;
		const password = formData.get('password') as string;
		const passwordConfirm = formData.get('passwordConfirm') as string;

		logger.debug('Sign up action initiated');
		// Validate input
		const validation = signUpSchema.safeParse({ email, password, passwordConfirm });
		if (!validation.success) {
			const errors = validation.error.flatten();
			logger.debug('Validation errors:', errors);
			return fail(400, {
				errors: errors.fieldErrors
			});
		}

		const pb = createPocketBaseInstance();
		logger.debug('PocketBase instance created for sign up');
		try {
			// Create user
			const user = await pb.collection('users').create({
				email,
				password,
				passwordConfirm
			});

			// Create user access record
			await ensureUserAccessRecord(user.id);

			// Send verification email
			try {
				await pb.collection('users').requestVerification(email);
				logger.debug(`Verification email sent to ${email}`);
				logAuditEvent({
					eventType: AuditEventType.EMAIL_VERIFICATION_REQUEST,
					userId: user.id,
					email,
					ipAddress: clientIp,
					success: true
				});
			} catch (verifyError) {
				logger.warn('Failed to send verification email:', verifyError);
			}

			// // Auto sign in after registration
			// await pb.collection('users').authWithPassword(email, password);

			// // Set cookie
			// const cookie = serializeAuthCookie(pb);
			// cookies.set('pb_auth', cookie, {
			// 	path: '/',
			// 	httpOnly: true,
			// 	sameSite: 'lax',
			// 	secure: process.env.NODE_ENV === 'production',
			// 	maxAge: 60 * 60 * 24 * 7
			// });

			// // Reset rate limit on successful signup
			// resetRateLimit(rateLimitKey);

			// // Log successful signup
			// logAuditEvent({
			// 	eventType: AuditEventType.SIGNUP,
			// 	userId: user.id,
			// 	email,
			// 	ipAddress: clientIp,
			// 	success: true
			// });
		} catch (error) {
			const authError = toAuthError(error);
			logger.error('Sign up error:', authError);

			// Log failed signup
			logAuditEvent({
				eventType: AuditEventType.SIGNUP,
				email,
				ipAddress: clientIp,
				success: false,
				metadata: { error: authError.type }
			});

			return fail(400, {
				error: getErrorMessage(authError)
			});
		}
	},

	signIn: async ({ request, cookies, getClientAddress }: RequestEvent) => {
		const clientIp = getClientAddress();
		const formData = await request.formData();
		const data = {
			email: formData.get('email') as string,
			password: formData.get('password') as string
		};

		// Check account lockout first
		const lockStatus = checkAccountLock(data.email);
		if (lockStatus.locked) {
			const timeRemaining = formatLockoutTime(lockStatus.remainingTime);
			logger.warn(`Login attempt for locked account: ${data.email}`);

			logAuditEvent({
				eventType: AuditEventType.ACCOUNT_LOCKED,
				email: data.email,
				ipAddress: clientIp,
				success: false,
				metadata: { remainingTime: lockStatus.remainingTime }
			});

			return fail(403, {
				error: `Account is temporarily locked due to too many failed login attempts. Please try again in ${timeRemaining}.`
			});
		}

		const rateLimitKey = `signin:${clientIp}:${data.email}`;

		// Check rate limit: 5 login attempts per 15 minutes per IP+email
		const rateLimit = checkRateLimit(rateLimitKey, { max: 5, windowMs: 15 * 60 * 1000 });
		if (rateLimit.limited) {
			logger.warn(`Rate limit exceeded for signin from ${clientIp} for ${data.email}`);

			logAuditEvent({
				eventType: AuditEventType.RATE_LIMIT_EXCEEDED,
				email: data.email,
				ipAddress: clientIp,
				success: false,
				metadata: { action: 'signin' }
			});

			return fail(429, {
				error: 'Too many login attempts. Please try again later.'
			});
		}

		// Validate input
		const validation = signInSchema.safeParse(data);
		if (!validation.success) {
			const errors = validation.error.flatten();
			return fail(400, {
				errors: errors.fieldErrors
			});
		}

		const pb = createPocketBaseInstance();

		try {
			// Authenticate
			await pb.collection('users').authWithPassword(data.email, data.password);

			const userId = pb.authStore.record?.id;
			const user = pb.authStore.record;
			if (!userId || !user) {
				pb.authStore.clear();
				return fail(500, {
					error: 'Authentication failed. Please try again.'
				});
			}
			const approvalStatus = await getUserApprovalStatus(userId);

			console.log('approvalStatus:', approvalStatus);
			// Check if email is verified
			if (!approvalStatus.verified) {
				pb.authStore.clear();
				logger.info(`Login attempt by unverified user: ${data.email}`);
				logAuditEvent({
					eventType: AuditEventType.SIGNIN,
					userId,
					email: data.email,
					ipAddress: clientIp,
					success: false,
					metadata: { reason: 'email_not_verified' }
				});

				return fail(403, {
					error: 'Please verify your email address before signing in.'
				});
			}

			console.log('Approval Status:', approvalStatus);
			// Check if user is approved
			if (!approvalStatus.approved) {
				pb.authStore.clear();
				logger.info(`Login attempt by unapproved user: ${data.email}`);
				logAuditEvent({
					eventType: AuditEventType.SIGNIN,
					userId,
					email: data.email,
					ipAddress: clientIp,
					success: false,
					metadata: { reason: 'not_approved' }
				});

				return fail(403, {
					error: 'Your account is pending admin approval. You will be notified once it is approved.'
				});
			}

			// Check user account status
			try {
				const userAccess = await pb
					.collection('user_access')
					.getFirstListItem(`user="${userId}"`, { fields: 'status' });

				if (userAccess.status !== 'active') {
					pb.authStore.clear();
					logger.info(`Login attempt by ${userAccess.status} user: ${data.email}`);
					logAuditEvent({
						eventType: AuditEventType.SIGNIN,
						userId,
						email: data.email,
						ipAddress: clientIp,
						success: false,
						metadata: { reason: `account_${userAccess.status}` }
					});

					return fail(403, {
						error: `Account is ${userAccess.status}. Please contact support.`
					});
				}
			} catch (error) {
				logger.error('Error checking user status:', error);
				pb.authStore.clear();
				return fail(500, {
					error: 'An error occurred during login. Please try again.'
				});
			}

			// Set cookie
			const cookie = serializeAuthCookie(pb);
			cookies.set('pb_auth', cookie, {
				path: '/',
				httpOnly: true,
				sameSite: 'lax',
				secure: process.env.NODE_ENV === 'production',
				maxAge: 60 * 60 * 24 * 7
			});

			// Reset both rate limit and account lockout on successful signin
			resetRateLimit(rateLimitKey);
			resetAccountLock(data.email);

			// Log successful signin
			logAuditEvent({
				eventType: AuditEventType.SIGNIN,
				userId,
				email: data.email,
				ipAddress: clientIp,
				success: true
			});
		} catch (error) {
			// Record failed attempt for account lockout
			const lockResult = recordFailedAttempt(data.email);

			const authError = toAuthError(error);
			logger.error('Sign in error:', authError);

			// Log failed login
			logAuditEvent({
				eventType: AuditEventType.FAILED_LOGIN,
				email: data.email,
				ipAddress: clientIp,
				success: false,
				metadata: {
					error: authError.type,
					attemptsRemaining: 5 - lockResult.attempts
				}
			});

			// If account is now locked, show lockout message
			if (lockResult.locked) {
				const timeRemaining = formatLockoutTime(lockResult.remainingTime);

				logAuditEvent({
					eventType: AuditEventType.ACCOUNT_LOCKED,
					email: data.email,
					ipAddress: clientIp,
					success: false,
					metadata: { lockDuration: lockResult.remainingTime }
				});

				return fail(403, {
					error: `Too many failed login attempts. Account locked for ${timeRemaining}.`
				});
			}

			// Show attempts remaining if approaching lockout
			const attemptsRemaining = 5 - lockResult.attempts;
			if (attemptsRemaining <= 2 && attemptsRemaining > 0) {
				return fail(400, {
					error: `${getErrorMessage(authError)} (${attemptsRemaining} ${attemptsRemaining === 1 ? 'attempt' : 'attempts'} remaining)`
				});
			}

			return fail(400, {
				error: getErrorMessage(authError)
			});
		}
	}
};
