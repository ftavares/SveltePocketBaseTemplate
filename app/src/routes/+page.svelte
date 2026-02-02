<script lang="ts">
	import * as m from '$lib/paraglide/messages';
</script>

<div class="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
	<div class="max-w-2xl text-center">
		<h1 class="text-4xl font-bold text-gray-900 dark:text-white mb-4">
			{m.hello_world({ name: 'SvelteKit' })}
		</h1>
		<p class="text-gray-600 dark:text-gray-400">
			Visit <a href="https://svelte.dev/docs/kit" class="text-blue-600 hover:underline dark:text-blue-400">svelte.dev/docs/kit</a> to read the documentation
		</p>
	</div>
</div>
