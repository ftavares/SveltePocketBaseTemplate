<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ActionData } from './$types';

	export let form: ActionData;

	let loading = false;
</script>

<div
	class="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8 dark:bg-gray-900"
>
	<div class="w-full max-w-md space-y-8">
		<div>
			<h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-white">
				Forgot Password
			</h2>
			<p class="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
				Enter your email address and we'll send you a password reset link
			</p>
		</div>

		{#if form?.success}
			<div class="rounded-md bg-green-50 p-4 dark:bg-green-900/20">
				<p class="text-sm text-green-800 dark:text-green-200">
					Password reset email sent! Check your inbox for instructions.
				</p>
			</div>
		{:else}
			<form
				class="mt-8 space-y-6"
				method="POST"
				use:enhance={() => {
					loading = true;
					return async ({ update }) => {
						loading = false;
						await update();
					};
				}}
			>
				<div class="-space-y-px rounded-md shadow-sm">
					<div>
						<label for="email" class="sr-only">Email address</label>
						<input
							id="email"
							name="email"
							type="email"
							autocomplete="email"
							required
							class="relative block w-full appearance-none rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder-gray-500 focus:z-10 focus:border-indigo-500 focus:ring-indigo-500 focus:outline-none sm:text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder-gray-400"
							placeholder="Email address"
						/>
					</div>
				</div>

				{#if form?.error}
					<div class="rounded-md bg-red-50 p-4 dark:bg-red-900/20">
						<p class="text-sm text-red-800 dark:text-red-200">{form.error}</p>
					</div>
				{/if}

				<div>
					<button
						type="submit"
						disabled={loading}
						class="group relative flex w-full justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-600"
					>
						{loading ? 'Sending...' : 'Send Reset Link'}
					</button>
				</div>

				<div class="text-center">
					<a
						href="/auth"
						class="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
					>
						Back to Sign In
					</a>
				</div>
			</form>
		{/if}
	</div>
</div>
