<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { enhance } from '$app/forms';
	import type { ActionData } from './$types';

	export let form: ActionData;

	let status: 'loading' | 'success' | 'error' = 'loading';
	let message = '';
	let resendLoading = false;

	onMount(async () => {
		const token = $page.url.searchParams.get('token');

		if (!token) {
			status = 'error';
			message = 'Invalid verification link';
			return;
		}

		try {
			const response = await fetch(`/api/verify-email?token=${token}`, {
				method: 'POST'
			});

			const data = await response.json();

			if (response.ok) {
				status = 'success';
				message = data.message || 'Email verified successfully!';
			} else {
				status = 'error';
				message = data.error || 'Verification failed';
			}
		} catch (error) {
			status = 'error';
			message = 'An error occurred during verification';
		}
	});
</script>

<div class="bg-base-200 min-h-screen">
	<div class="hero min-h-screen">
		<div class="hero-content w-full max-w-md flex-col">
			<div class="card bg-base-100 w-full shadow-xl">
				<div class="card-body gap-6 text-center">
					{#if status === 'loading'}
						<div class="flex justify-center">
							<span class="loading loading-spinner loading-lg"></span>
						</div>
						<h2 class="text-2xl font-semibold">Verifying your email...</h2>
					{:else if status === 'success'}
						<div class="alert alert-success">
							<span>{message}</span>
						</div>
						<div class="card-actions justify-center">
							<a href="/auth" class="btn btn-primary">Go to Sign In</a>
						</div>
					{:else}
						<div class="alert alert-error">
							<span>{message}</span>
						</div>

						{#if form?.success}
							<div class="alert alert-success">
								<span>Verification email sent! Check your inbox.</span>
							</div>
						{:else if form?.error}
							<div class="alert alert-error">
								<span>{form.error}</span>
							</div>
						{/if}

						<div class="space-y-3">
							<form
								method="POST"
								use:enhance={() => {
									resendLoading = true;
									return async ({ update }) => {
										resendLoading = false;
										await update();
									};
								}}
							>
								<button
									type="submit"
									disabled={resendLoading}
									class:loading={resendLoading}
									class="btn btn-primary w-full"
								>
									{resendLoading ? 'Sending...' : 'Resend Verification Email'}
								</button>
							</form>

							<a href="/auth" class="link link-primary text-sm">Back to Sign In</a>
						</div>
					{/if}
				</div>
			</div>
		</div>
	</div>
</div>
