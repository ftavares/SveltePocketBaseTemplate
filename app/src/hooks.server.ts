import type { Handle } from '@sveltejs/kit';
import { sequence } from '@sveltejs/kit/hooks';
import { paraglideMiddleware } from '$lib/paraglide/server';
import { createPocketBaseInstance } from '$lib/server/pb';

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
	
	event.locals.pb = pb;
	event.locals.user = pb.authStore.isValid ? pb.authStore.model : null;

	const response = await resolve(event);

	return response;
};

export const handle: Handle = sequence(handleParaglide, handleAuth);
