<script lang="ts">
	import { page } from '$app/stores';
	
	let { error } = $props();
</script>

<div class="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
	<div class="max-w-md w-full text-center">
		<h1 class="text-6xl font-bold text-gray-900 dark:text-white mb-4">
			{$page.status || 500}
		</h1>
		<h2 class="text-2xl font-semibold text-gray-700 dark:text-gray-300 mb-4">
			{$page.status === 404 ? 'Page not found' : 'Something went wrong'}
		</h2>
		<p class="text-gray-600 dark:text-gray-400 mb-8">
			{error?.message || 'An unexpected error occurred'}
		</p>
		<a
			href="/"
			class="inline-block rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:bg-blue-700 dark:hover:bg-blue-600"
		>
			Go back home
		</a>
	</div>
</div>
