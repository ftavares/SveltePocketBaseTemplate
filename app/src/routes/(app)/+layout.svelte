<script lang="ts">
	import { page } from '$app/state';
	import { locales, localizeHref } from '$lib/paraglide/runtime';
	import LanguageSwitcher from '$components/LanguageSwitcher.svelte';
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';

	let { children } = $props();
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>

<div class="min-h-screen flex flex-col">
	<header class="bg-white dark:bg-gray-800 shadow">
		<div class="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
			<a href="/" class="text-xl font-bold text-gray-900 dark:text-white">
				TestApp
			</a>
			<LanguageSwitcher />
		</div>
	</header>
	
	<main class="flex-1">
		{@render children()}
	</main>
</div>

<!-- Hidden language links for SEO -->
<div style="display:none">
	{#each locales as locale}
		<a href={localizeHref(page.url.pathname, { locale })}>
			{locale}
		</a>
	{/each}
</div>
