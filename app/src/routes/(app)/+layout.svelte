<script lang="ts">
	import { page } from '$app/state';
	import { locales, localizeHref } from '$lib/paraglide/runtime';
	import LanguageSwitcher from '$components/LanguageSwitcher.svelte';
	import '../../app.css';
	import favicon from '$lib/assets/favicon.svg';

	let { children } = $props();
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>

<div class="bg-base-200 min-h-screen">
	<header class="navbar bg-base-100 shadow">
		<div
			class="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8"
		>
			<a href="/" class="text-lg font-semibold">TestApp</a>
			<LanguageSwitcher />
		</div>
	</header>

	<main class="min-h-[calc(100vh-4rem)]">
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
