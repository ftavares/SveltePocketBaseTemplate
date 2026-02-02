<script lang="ts">
	import { enhance } from '$app/forms';
	
	let { data } = $props();
</script>

<div class="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
	<div class="mx-auto max-w-3xl">
		<div class="rounded-lg bg-white dark:bg-gray-800 p-8 shadow">
			<h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-6">
				Account
			</h1>

			<div class="space-y-6">
				<div>
					<div class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
						Email
					</div>
					<p class="text-gray-900 dark:text-white">{data.user?.email || 'N/A'}</p>
				</div>

				<div>
					<div class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
						Name
					</div>
					<p class="text-gray-900 dark:text-white">{data.user?.name || 'Not set'}</p>
				</div>

				<div class="pt-4">
					<form method="POST" action="?/logout" use:enhance>
						<button
							type="submit"
							class="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
						>
							Sign out
						</button>
					</form>
				</div>
			</div>
		</div>
	</div>
</div>
