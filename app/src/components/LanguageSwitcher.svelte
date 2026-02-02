<script lang="ts">
	import { locales } from '$lib/paraglide/runtime';
	
	let selectedLocale = $state('en');
	
	function handleChange(e: Event) {
		const target = e.currentTarget as HTMLSelectElement;
		window.location.pathname = `/${target.value}${window.location.pathname.substring(3)}`;
	}
</script>

<div class="relative inline-block">
	<select
		bind:value={selectedLocale}
		onchange={handleChange}
		class="block rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
		aria-label="Select language"
	>
		{#each locales as locale}
			<option value={locale}>
				{locale.toUpperCase()}
			</option>
		{/each}
	</select>
</div>
