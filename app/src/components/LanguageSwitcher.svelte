<script lang="ts">
	import { locales } from '$lib/paraglide/runtime';

	let selectedLocale = $state('en');

	function handleChange(e: Event) {
		const target = e.currentTarget as HTMLSelectElement;
		window.location.pathname = `/${target.value}${window.location.pathname.substring(3)}`;
	}
</script>

<div class="inline-block">
	<select
		bind:value={selectedLocale}
		onchange={handleChange}
		class="select select-bordered select-sm"
		aria-label="Select language"
	>
		{#each locales as locale}
			<option value={locale}>{locale.toUpperCase()}</option>
		{/each}
	</select>
</div>
