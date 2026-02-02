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

<div
	class="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8 dark:bg-gray-900"
>
	<div class="w-full max-w-md space-y-8">
		<div class="text-center">
			{#if status === 'loading'}
				<div class="flex justify-center">
					<div class="h-12 w-12 animate-spin rounded-full border-b-2 border-indigo-600"></div>
				</div>
				<h2 class="mt-4 text-2xl font-bold text-gray-900 dark:text-white">
					Verifying your email...
				</h2>
			{:else if status === 'success'}
				<div
					class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900"
				>
					<svg
						class="h-6 w-6 text-green-600 dark:text-green-300"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M5 13l4 4L19 7"
						/>
					</svg>
				</div>
				<h2 class="mt-4 text-2xl font-bold text-gray-900 dark:text-white">Email Verified!</h2>
				<p class="mt-2 text-sm text-gray-600 dark:text-gray-400">{message}</p>
				<div class="mt-6">
					<a
						href="/auth"
						class="inline-flex items-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none dark:bg-indigo-500 dark:hover:bg-indigo-600"
					>
						Go to Sign In
					</a>
				</div>
			{:else}
				<div
					class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900"
				>
					<svg
						class="h-6 w-6 text-red-600 dark:text-red-300"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M6 18L18 6M6 6l12 12"
						/>
					</svg>
				</div>
				<h2 class="mt-4 text-2xl font-bold text-gray-900 dark:text-white">Verification Failed</h2>
				<p class="mt-2 text-sm text-gray-600 dark:text-gray-400">{message}</p>

				{#if form?.success}
					<div class="mt-4 rounded-md bg-green-50 p-4 dark:bg-green-900/20">
						<p class="text-sm text-green-800 dark:text-green-200">
							Verification email sent! Check your inbox.
						</p>
					</div>
				{:else if form?.error}
					<div class="mt-4 rounded-md bg-red-50 p-4 dark:bg-red-900/20">
						<p class="text-sm text-red-800 dark:text-red-200">{form.error}</p>
					</div>
				{/if}

				<div class="mt-6 space-y-4">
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
							class="inline-flex items-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-600"
						>
							{resendLoading ? 'Sending...' : 'Resend Verification Email'}
						</button>
					</form>

					<div>
						<a
							href="/auth"
							class="text-sm text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
						>
							Back to Sign In
						</a>
					</div>
				</div>
			{/if}
		</div>
	</div>
</div>
