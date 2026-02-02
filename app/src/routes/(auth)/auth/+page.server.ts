import { fail, redirect } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';
import { signUpSchema, signInSchema } from '$lib/validation/auth';
import { createPocketBaseInstance, serializeAuthCookie } from '$lib/server/pb';

export const load = async ({ locals }: { locals: App.Locals }) => {
	// Redirect to account if already authenticated
	if (locals.pb?.authStore.isValid) {
		console.log('User already authenticated, redirecting to /account');
		redirect(302, '/account');
	}

	return {
		error: null
	};
};

export const actions = {
	signUp: async ({ request, cookies }: RequestEvent) => {
		const formData = await request.formData();
		const email = formData.get('email') as string;
		const password = formData.get('password') as string;
		const passwordConfirm = formData.get('passwordConfirm') as string;

		console.log('Sign up action initiated');
		// Validate input
		const validation = signUpSchema.safeParse({ email, password, passwordConfirm });
		if (!validation.success) {
			const errors = validation.error.flatten();
			console.log('Validation errors:', errors);
			return fail(400, {
				errors: errors.fieldErrors
			});
		}

		const pb = createPocketBaseInstance();
		console.log('PocketBase instance created for sign up');
		try {
			// Create user
			await pb.collection('users').create({
				email,
				password,
				passwordConfirm
			});

			// Auto sign in after registration
			await pb.collection('users').authWithPassword(email, password);

			// Set cookie
			const cookie = serializeAuthCookie(pb);
			cookies.set('pb_auth', cookie, {
				path: '/',
				httpOnly: true,
				sameSite: 'lax',
				secure: process.env.NODE_ENV === 'production',
				maxAge: 60 * 60 * 24 * 7 // 7 days
			});

			//redirect(303, '/account');
		} catch (error: any) {
			console.error('Sign up error:', error.message);
			return fail(400, {
				error: error?.message || 'Failed to create account. Please try again.'
			});
		}
	},

	signIn: async ({ request, cookies }: RequestEvent) => {
		const formData = await request.formData();
		const data = {
			email: formData.get('email') as string,
			password: formData.get('password') as string
		};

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

			// Set cookie
			const cookie = serializeAuthCookie(pb);
			cookies.set('pb_auth', cookie, {
				path: '/',
				httpOnly: true,
				sameSite: 'lax',
				secure: process.env.NODE_ENV === 'production',
				maxAge: 60 * 60 * 24 * 7 // 7 days
			});

			redirect(303, '/account');
		} catch (error: any) {
			return fail(400, {
				error: 'Invalid email or password'
			});
		}
	}
};
