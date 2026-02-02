import type { Handle } from '@sveltejs/kit';
import { sequence } from '@sveltejs/kit/hooks';
import { paraglideMiddleware } from '$lib/paraglide/server';
import { createPocketBaseInstance, serializeAuthCookie } from '$lib/server/pb';
import { refreshTokenIfNeeded } from '$lib/server/session';
import { logger } from '$lib/logger';

const handleParaglide: Handle = ({ event, resolve }) =>
	paraglideMiddleware(event.request, ({ request, locale }) => {
		event.request = request;

		return resolve(event, {
			transformPageChunk: ({ html }) => html.replace('%paraglide.lang%', locale)
		});
	});

const handleAuth: Handle = async ({ event, resolve }) => {
	const pb = createPocketBaseInstance();
	const cookie = event.cookies.get('pb_auth') ?? '';

	pb.authStore.loadFromCookie(cookie);

	// Refresh token if approaching expiry
	if (pb.authStore.isValid) {
		const refreshed = await refreshTokenIfNeeded(pb);
		if (refreshed) {
			logger.debug('Token refreshed in middleware');
			// Update cookie with new token
			const newCookie = serializeAuthCookie(pb);
			event.cookies.set('pb_auth', newCookie, {
				path: '/',
				httpOnly: true,
				sameSite: 'lax',
				secure: process.env.NODE_ENV === 'production',
				maxAge: 60 * 60 * 24 * 7 // 7 days
			});
		}
	}

	event.locals.pb = pb;
	event.locals.user = pb.authStore.isValid ? pb.authStore.model : null;

	const response = await resolve(event);

	// Add security headers
	response.headers.set('X-Frame-Options', 'DENY');
	response.headers.set('X-Content-Type-Options', 'nosniff');
	response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

	// Add HSTS in production
	if (process.env.NODE_ENV === 'production') {
		response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
	}

	// Add CSP
	response.headers.set(
		'Content-Security-Policy',
		[
			"default-src 'self'",
			"script-src 'self' 'unsafe-inline'",
			"style-src 'self' 'unsafe-inline'",
			"img-src 'self' data: https:",
			"font-src 'self' data:",
			"connect-src 'self'",
			"frame-ancestors 'none'",
			"base-uri 'self'",
			"form-action 'self'"
		].join('; ')
	);

	return response;
};

export const handle: Handle = sequence(handleParaglide, handleAuth);
