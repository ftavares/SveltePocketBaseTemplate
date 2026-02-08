<script lang="ts">
	import { slide } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { themeChange } from 'theme-change';
	import { onMount } from 'svelte';
	import Settings from '../settings/Settings.svelte';
	import IconBars3 from '~icons/heroicons/bars-3-20-solid';

	interface MenuItem {
		id: string;
		label: string;
		icon?: any;
		href?: string;
		children?: MenuItem[];
	}

	interface Props {
		items?: MenuItem[];
		collapsed?: boolean;
		hideTopBar?: boolean;
		user?: any;
	}

	let { user, items, collapsed = $bindable(false), hideTopBar = false }: Props = $props();
	let expandedItems = $state<Set<string>>(new Set());

	function toggleExpand(id: string) {
		const newExpanded = new Set(expandedItems);
		if (newExpanded.has(id)) {
			newExpanded.delete(id);
		} else {
			newExpanded.add(id);
		}
		expandedItems = newExpanded;
	}

	onMount(async () => {
		themeChange(true);
	});
</script>

<div class="bg-base-200 flex h-full w-full flex-col" class:w-16={collapsed}>
	<nav class="flex h-full w-full flex-col overflow-hidden">
		<div class="border-base-300 flex items-center justify-between border-b p-2">
			<button
				onclick={() => (collapsed = !collapsed)}
				class="btn btn-ghost btn-sm"
				title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
			>
				<IconBars3 class={`h-5 w-5 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
			</button>
		</div>

		<ul class="flex-1 overflow-y-auto py-4">
			{#each items as item (item.id)}
				<li class="relative">
					{#if item.children && item.children.length > 0}
						<!-- Parent item with children -->
						<button
							onclick={() => toggleExpand(item.id)}
							class="hover:bg-base-300 flex w-full items-center gap-3 px-4 py-3 text-left transition-colors"
							title={collapsed ? item.label : ''}
						>
							{#if item.icon}
								{@const Icon = item.icon}
								<Icon class="h-5 w-5" />
							{/if}
							{#if !collapsed}
								<span class="flex-1">{item.label}</span>
								<span
									class="text-sm transition-transform"
									class:rotate-90={expandedItems.has(item.id)}
								>
									▶
								</span>
							{/if}
						</button>

						{#if expandedItems.has(item.id) && !collapsed}
							<ul transition:slide={{ duration: 200, easing: cubicOut }} class="bg-base-300/40">
								{#each item.children as child (child.id)}
									<li>
										<a
											href={child.href ?? '#'}
											class="hover:bg-base-300 block py-2 pr-4 pl-8 transition-colors"
										>
											{child.label}
										</a>
									</li>
								{/each}
							</ul>
						{/if}
					{:else}
						<!-- Single item without children -->
						<a
							href={item.href ?? '#'}
							class="hover:bg-base-300 flex items-center gap-3 px-4 py-3 transition-colors"
							title={collapsed ? item.label : ''}
						>
							{#if item.icon}
								{@const Icon = item.icon}
								<Icon class="h-5 w-5" />
							{/if}
							{#if !collapsed}
								<span>{item.label}</span>
							{/if}
						</a>
					{/if}
				</li>
			{/each}
		</ul>
		<Settings {user} {collapsed} />
	</nav>
</div>
