<script lang="ts">
	import { enhance } from '$app/forms';
	let { data } = $props();
	let showPassword = $state(false);
	let isSignUp = $state(false);
</script>

<div class="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
	<div class="w-full max-w-md space-y-8">
		<div>
			<h2 class="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
				{isSignUp ? 'Create account' : 'Sign in'}
			</h2>
		</div>

		<form method="POST" action={isSignUp ? '?/signUp' : '?/signIn'} use:enhance class="mt-8 space-y-6">
			{#if data?.error}
				<div class="rounded-md bg-red-50 dark:bg-red-900 p-4">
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
						type="email"
						autocomplete="email"
						required
						class="relative block w-full appearance-none rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:z-10 focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:bg-gray-800"
						placeholder="Email address"
					/>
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
							class="relative block w-full appearance-none rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:z-10 focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:bg-gray-800"
							placeholder="Password"
						/>
						<button
							type="button"
							onclick={() => (showPassword = !showPassword)}
							class="absolute right-3 top-2.5 text-gray-500 dark:text-gray-400"
						>
							{showPassword ? '✕' : '○'}
						</button>
					</div>
				</div>

				{#if isSignUp}
					<div>
						<label for="passwordConfirm" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
							Confirm password
						</label>
						<input
							id="passwordConfirm"
							name="passwordConfirm"
							type="password"
							autocomplete="new-password"
							required
							class="relative block w-full appearance-none rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:z-10 focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:bg-gray-800"
							placeholder="Confirm password"
						/>
					</div>
				{/if}
			</div>

			<div>
				<button
					type="submit"
					class="group relative flex w-full justify-center rounded-lg border border-transparent bg-blue-600 dark:bg-blue-700 py-2 px-4 text-sm font-medium text-white hover:bg-blue-700 dark:hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
				>
					{isSignUp ? 'Create account' : 'Sign in'}
				</button>
			</div>

			<div class="text-center">
				<button
					type="button"
					onclick={() => (isSignUp = !isSignUp)}
					class="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300"
				>
					{isSignUp ? 'Already have an account? Sign in' : 'Need an account? Sign up'}
				</button>
			</div>
		</form>
	</div>
</div>
