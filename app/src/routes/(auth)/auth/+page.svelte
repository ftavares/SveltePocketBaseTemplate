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

<div class="bg-base-200 min-h-screen">
	<div class="hero min-h-screen">
		<div class="hero-content w-full max-w-md flex-col">
			<div class="card bg-base-100 w-full shadow-xl">
				<div class="card-body gap-6">
					<h2 class="card-title justify-center text-2xl">
						{isSignUp ? 'Create account' : 'Sign in'}
					</h2>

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
						class="space-y-4"
					>
						{#if data?.error}
							<div class="alert alert-error" role="alert">
								<span>{data.error}</span>
							</div>
						{/if}

						<div class="space-y-3">
							<div class="form-control">
								<label for="email" class="label">
									<span class="label-text">Email address</span>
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
									class={`input input-bordered w-full ${errors?.email ? 'input-error' : ''}`}
									placeholder="Email address"
								/>
								{#if errors?.email}
									<label class="label">
										<span class="label-text-alt text-error">{errors.email[0]}</span>
									</label>
								{/if}
							</div>

							<div class="form-control">
								<label for="password" class="label">
									<span class="label-text">Password</span>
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
										class={`input input-bordered w-full pr-16 ${errors?.password ? 'input-error' : ''}`}
										placeholder="Password"
									/>
									<button
										type="button"
										onclick={() => (showPassword = !showPassword)}
										aria-label={showPassword ? 'Hide password' : 'Show password'}
										class="btn btn-ghost btn-xs absolute top-2 right-2"
									>
										{showPassword ? 'Hide' : 'Show'}
									</button>
								</div>
								{#if errors?.password}
									<label class="label">
										<span class="label-text-alt text-error">{errors.password[0]}</span>
									</label>
								{/if}
							</div>

							{#if isSignUp}
								<div class="form-control">
									<label for="passwordConfirm" class="label">
										<span class="label-text">Confirm password</span>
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
										class={`input input-bordered w-full ${errors?.passwordConfirm ? 'input-error' : ''}`}
										placeholder="Confirm password"
									/>
									{#if errors?.passwordConfirm}
										<label class="label">
											<span class="label-text-alt text-error">
												{errors.passwordConfirm[0]}
											</span>
										</label>
									{/if}
								</div>
							{/if}
						</div>

						<button
							type="submit"
							disabled={isSubmitting}
							class:loading={isSubmitting}
							class="btn btn-primary w-full"
						>
							{isSignUp ? 'Create account' : 'Sign in'}
						</button>

						<div class="space-y-2 text-center">
							{#if !isSignUp}
								<div>
									<a href="/forgot-password" class="link link-primary text-sm">
										Forgot your password?
									</a>
								</div>
							{/if}
							<button
								type="button"
								onclick={() => (isSignUp = !isSignUp)}
								class="link link-primary text-sm"
							>
								{isSignUp ? 'Already have an account? Sign in' : 'Need an account? Sign up'}
							</button>
						</div>
					</form>
				</div>
			</div>
		</div>
	</div>
</div>
