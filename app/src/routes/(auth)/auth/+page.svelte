<script lang="ts">
	import { enhance } from '$app/forms';
	import { signInSchema, signUpSchema } from '$lib/validation/auth';
	import type { ZodError } from 'zod';

	let { data = {} } = $props<{
		data?: {
			error?: string;
			errors?: { email?: string[]; password?: string[]; passwordConfirm?: string[] };
		};
	}>();
	let showPassword = $state(false);
	let isSignUp = $state(false);
	let isSubmitting = $state(false);
	let formValues = $state({ email: '', password: '', passwordConfirm: '' });
	let clientErrors = $state<{
		email?: string[];
		password?: string[];
		passwordConfirm?: string[];
	}>({});

	// Combine server and client errors
	let errors = $derived(data?.errors || clientErrors);

	// Clear form when switching between sign in and sign up
	let previousIsSignUp = $state(false);
	let initialized = $state(false);

	$effect(() => {
		if (!initialized) {
			previousIsSignUp = isSignUp;
			initialized = true;
			return;
		}

		if (previousIsSignUp !== isSignUp) {
			formValues = { email: '', password: '', passwordConfirm: '' };
			clientErrors = {};
			previousIsSignUp = isSignUp;
		}
	});

	function validateField(field: 'email' | 'password' | 'passwordConfirm', value: string) {
		formValues[field] = value;

		const values = {
			email: formValues.email,
			password: formValues.password,
			...(isSignUp && { passwordConfirm: formValues.passwordConfirm })
		};

		const schema = isSignUp ? signUpSchema : signInSchema;
		const result = schema.safeParse(values);

		if (!result.success) {
			const fieldErrors = result.error.flatten().fieldErrors as typeof clientErrors;
			// Only update the error for the field being validated
			if (fieldErrors[field]) {
				clientErrors = { ...clientErrors, [field]: fieldErrors[field] };
			} else {
				// Clear error for this field if it's now valid
				const { [field]: removed, ...rest } = clientErrors;
				clientErrors = rest;
			}
		} else {
			// Clear error for this field if validation passes
			const { [field]: removed, ...rest } = clientErrors;
			clientErrors = rest;
		}
	}

	function validateForm(formData: FormData) {
		const values = {
			email: formData.get('email') as string,
			password: formData.get('password') as string,
			...(isSignUp && { passwordConfirm: formData.get('passwordConfirm') as string })
		};

		const schema = isSignUp ? signUpSchema : signInSchema;
		const result = schema.safeParse(values);

		if (!result.success) {
			clientErrors = result.error.flatten().fieldErrors as typeof clientErrors;
			return false;
		}

		clientErrors = {};
		return true;
	}
</script>

<div
	class="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8 dark:bg-gray-900"
>
	<div class="w-full max-w-md space-y-8">
		<div>
			<h2 class="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
				{isSignUp ? 'Create account' : 'Sign in'}
			</h2>
		</div>

		<form
			method="POST"
			action={isSignUp ? '?/signUp' : '?/signIn'}
			use:enhance={({ formData }) => {
				// Client-side validation before submission
				if (!validateForm(formData)) {
					return ({ update }) => update({ reset: false });
				}

				isSubmitting = true;
				return async ({ result, update }) => {
					isSubmitting = false;
					if (result.type === 'failure') {
						console.error('Form submission failed:', result);
					} else if (result.type === 'error') {
						console.error('Form error:', result);
					}
					// Let SvelteKit handle redirects and other result types
					await update();
				};
			}}
			class="mt-8 space-y-6"
		>
			{#if data?.error}
				<div class="rounded-md bg-red-50 p-4 dark:bg-red-900" role="alert">
					<p class="text-sm font-medium text-red-800 dark:text-red-200">{data.error}</p>
				</div>
			{/if}

			<div class="space-y-4 rounded-md shadow-sm">
				<div>
					<label for="email" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
						Email address
					</label>
					<input
						id="email"
						name="email"
						autocomplete="email"
						required
						aria-required="true"
						aria-invalid={errors?.email ? 'true' : undefined}
						value={formValues.email}
						onblur={(e) => validateField('email', e.currentTarget.value)}
						class="relative block w-full appearance-none rounded-lg border px-3 py-2 text-gray-900 placeholder-gray-500 focus:z-10 focus:outline-none dark:bg-gray-800 dark:text-white dark:placeholder-gray-400 {errors?.email
							? 'border-red-500 focus:border-red-500 focus:ring-red-500'
							: 'border-gray-300 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600'}"
						placeholder="Email address"
					/>
					{#if errors?.email}
						<p class="mt-1 text-sm text-red-600 dark:text-red-400">{errors.email[0]}</p>
					{/if}
				</div>

				<div>
					<label for="password" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
						Password
					</label>
					<div class="relative">
						<input
							id="password"
							name="password"
							type={showPassword ? 'text' : 'password'}
							autocomplete={isSignUp ? 'new-password' : 'current-password'}
							required
							aria-required="true"
							aria-invalid={errors?.password ? 'true' : undefined}
							value={formValues.password}
							onblur={(e) => validateField('password', e.currentTarget.value)}
							class="relative block w-full appearance-none rounded-lg border px-3 py-2 text-gray-900 placeholder-gray-500 focus:z-10 focus:outline-none dark:bg-gray-800 dark:text-white dark:placeholder-gray-400 {errors?.password
								? 'border-red-500 focus:border-red-500 focus:ring-red-500'
								: 'border-gray-300 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600'}"
							placeholder="Password"
						/>
						<button
							type="button"
							onclick={() => (showPassword = !showPassword)}
							aria-label={showPassword ? 'Hide password' : 'Show password'}
							class="absolute top-2.5 right-3 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
						>
							{showPassword ? '👁️' : '👁️‍🗨️'}
						</button>
					</div>
					{#if errors?.password}
						<p class="mt-1 text-sm text-red-600 dark:text-red-400">{errors.password[0]}</p>
					{/if}
				</div>

				{#if isSignUp}
					<div>
						<label
							for="passwordConfirm"
							class="block text-sm font-medium text-gray-700 dark:text-gray-300"
						>
							Confirm password
						</label>
						<input
							id="passwordConfirm"
							name="passwordConfirm"
							type="password"
							autocomplete="new-password"
							required
							aria-required="true"
							aria-invalid={errors?.passwordConfirm ? 'true' : undefined}
							value={formValues.passwordConfirm}
							oninput={(e) => validateField('passwordConfirm', e.currentTarget.value)}
							class="relative block w-full appearance-none rounded-lg border px-3 py-2 text-gray-900 placeholder-gray-500 focus:z-10 focus:outline-none dark:bg-gray-800 dark:text-white dark:placeholder-gray-400 {errors?.passwordConfirm
								? 'border-red-500 focus:border-red-500 focus:ring-red-500'
								: 'border-gray-300 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600'}"
							placeholder="Confirm password"
						/>
						{#if errors?.passwordConfirm}
							<p class="mt-1 text-sm text-red-600 dark:text-red-400">
								{errors.passwordConfirm[0]}
							</p>
						{/if}
					</div>
				{/if}
			</div>

			<div>
				<button
					type="submit"
					disabled={isSubmitting}
					class="group relative flex w-full justify-center rounded-lg border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:bg-blue-700 dark:hover:bg-blue-600 dark:focus:ring-offset-gray-900"
				>
					{isSignUp ? 'Create account' : 'Sign in'}
				</button>
			</div>

			<div class="space-y-2 text-center">
				{#if !isSignUp}
					<div>
						<a
							href="/forgot-password"
							class="text-sm text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
						>
							Forgot your password?
						</a>
					</div>
				{/if}
				<button
					type="button"
					onclick={() => (isSignUp = !isSignUp)}
					class="text-sm text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
				>
					{isSignUp ? 'Already have an account? Sign in' : 'Need an account? Sign up'}
				</button>
			</div>
		</form>
	</div>
</div>
