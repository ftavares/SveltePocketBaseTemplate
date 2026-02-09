<script lang="ts">
	import { onMount } from 'svelte';
	import IconChevronUp from '~icons/heroicons/chevron-up-20-solid';
	import IconCheck from '~icons/heroicons/check-20-solid';
	import IconArrowRightOnRectangle from '~icons/heroicons/arrow-right-on-rectangle-20-solid';
	import { enhance } from '$app/forms';

	interface Props {
		user: any;
		collapsed?: boolean;
	}

	let { user, collapsed = false }: Props = $props();
	let currentTheme = $state('cupcake');

	onMount(() => {
		// Get current theme from localStorage or document
		const savedTheme = localStorage.getItem('theme');
		if (savedTheme) {
			currentTheme = savedTheme;
		} else {
			const docTheme = document.documentElement.getAttribute('data-theme');
			currentTheme = docTheme || 'cupcake';
		}
	});

	function setTheme(theme: string) {
		document.documentElement.setAttribute('data-theme', theme);
		localStorage.setItem('theme', theme);
		currentTheme = theme;
	}
</script>

{#if user}
	<div class="border-base-300 border-t {collapsed ? 'p-2' : 'p-4'}">
		<div class={`dropdown ${collapsed ? 'dropdown-right dropdown-end' : 'dropdown-top'} w-full`}>
			<div
				tabindex="0"
				role="button"
				class="flex w-full cursor-pointer items-center gap-3 rounded-lg {collapsed
					? 'justify-center px-0 py-3'
					: 'justify-between px-3 py-2'} hover:bg-base-300 transition-colors"
				title={collapsed ? user.name || user.email : ''}
			>
				<div class="flex min-w-0 items-center gap-2">
					<div
						class="bg-primary text-primary-content flex h-8 w-8 items-center justify-center rounded-full"
					>
						{(user.name || user.email).charAt(0).toUpperCase()}
					</div>
					{#if !collapsed}
						<span class="truncate text-sm font-medium whitespace-nowrap">
							{user.name || user.email}
						</span>
					{/if}
				</div>
				{#if !collapsed}
					<IconChevronUp class="h-4 w-4" />
				{/if}
			</div>
			<ul
				class={`dropdown-content menu rounded-box bg-base-300 p-2 shadow ${collapsed ? 'fixed bottom-4 left-16 z-[1000] mb-0 w-64' : 'z-50 mb-2 w-full'}`}
			>
				<li class="menu-title">
					<span>Theme</span>
				</li>
				<li>
					<button onclick={() => setTheme('cupcake')} class:active={currentTheme === 'cupcake'}>
						{#if currentTheme === 'cupcake'}
							<IconCheck class="h-4 w-4" />
						{/if}
						Cupcake
					</button>
				</li>
				<li>
					<button onclick={() => setTheme('dim')} class:active={currentTheme === 'dim'}>
						{#if currentTheme === 'dim'}
							<IconCheck class="h-4 w-4" />
						{/if}
						Dim
					</button>
				</li>

				<div class="divider my-0"></div>
				<li>
					<!-- <button
						onclick={async () => {
							const { signOut } = await import('$lib/auth-client');
							await signOut({
								fetchOptions: {
									onSuccess: () => {
										window.location.href = '/login';
									}
								}
							});
						}}
						class="text-error"
					>
						<IconArrowRightOnRectangle class="h-4 w-4" />
						Logout
					</button> -->

					<form method="POST" action="/account?/logout" use:enhance>
						<button type="submit" class="text-error flex w-full items-center gap-2">
							<IconArrowRightOnRectangle class="h-4 w-4" />
							Sign out
						</button>
					</form>
				</li>
			</ul>
		</div>
	</div>
{/if}
