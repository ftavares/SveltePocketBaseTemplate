<script lang="ts">
	import type { LayoutData } from './$types';

	let { children, data }: { children: any; data: LayoutData } = $props();
</script>

<div class="min-h-screen bg-gray-100 dark:bg-gray-900">
	<!-- Admin Header -->
	<nav class="border-b border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
		<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
			<div class="flex h-16 items-center justify-between">
				<div class="flex items-center gap-4">
					<a href="/admin/approvals" class="text-xl font-bold text-gray-900 dark:text-white">
						Admin Panel
					</a>
				</div>

				<div class="flex items-center gap-4">
					<span class="text-sm text-gray-600 dark:text-gray-400">
						{data.adminEmail}
					</span>
					<a
						href="/account"
						class="rounded-lg px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
					>
						My Account
					</a>
				</div>
			</div>
		</div>
	</nav>

	<!-- Admin Content -->
	<div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
		<slot />
	</div>
</div>

<style>
	/* Admin layout specific styles */
</style>
