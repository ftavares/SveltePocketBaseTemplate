<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ActionData } from './$types';

	export let form: ActionData;

	let loading = false;
</script>

<div class="bg-base-200 min-h-screen">
	<div class="hero min-h-screen">
		<div class="hero-content w-full max-w-md flex-col">
			<div class="card bg-base-100 w-full shadow-xl">
				<div class="card-body gap-6">
					<div class="text-center">
						<h2 class="card-title justify-center text-2xl">Forgot Password</h2>
						<p class="text-base-content/70 text-sm">
							Enter your email address and we'll send you a password reset link
						</p>
					</div>

					{#if form?.success}
						<div class="alert alert-success">
							<span>Password reset email sent! Check your inbox for instructions.</span>
						</div>
					{:else}
						<form
							class="space-y-4"
							method="POST"
							use:enhance={() => {
								loading = true;
								return async ({ update }) => {
									loading = false;
									await update();
								};
							}}
						>
							<div class="form-control">
								<label for="email" class="label">
									<span class="label-text">Email address</span>
								</label>
								<input
									id="email"
									name="email"
									type="email"
									autocomplete="email"
									required
									class="input input-bordered w-full"
									placeholder="Email address"
								/>
							</div>

							{#if form?.error}
								<div class="alert alert-error">
									<span>{form.error}</span>
								</div>
							{/if}

							<button type="submit" disabled={loading} class:loading class="btn btn-primary w-full">
								{loading ? 'Sending...' : 'Send Reset Link'}
							</button>

							<div class="text-center">
								<a href="/auth" class="link link-primary text-sm">Back to Sign In</a>
							</div>
						</form>
					{/if}
				</div>
			</div>
		</div>
	</div>
</div>
