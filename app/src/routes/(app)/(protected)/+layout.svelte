<script lang="ts">
	import SideMenu from '$components/sideMenu/SideMenu.svelte';
	import IconChartBar from '~icons/heroicons/chart-bar-20-solid';
	import IconUsers from '~icons/heroicons/users-20-solid';
	import IconUser from '~icons/heroicons/user-20-solid';
	import IconClipboardCheck from '~icons/heroicons/clipboard-document-check-20-solid';

	let { data, children } = $props();

	let sidebarOpen = $state(false);
	let sidebarCollapsed = $state(false);

	function closeSidebar() {
		sidebarOpen = false;
	}

	const user = $derived(data?.user);
	const isAdmin = $derived(data?.isAdmin);

	// Build menu items conditionally based on admin status
	const menuItems = $derived(() => {
		const items = [
			{
				id: 'dashboard',
				label: 'Dashboard',
				icon: IconChartBar,
				href: '/'
			},
			{
				id: 'visitor',
				label: 'Visitor Counter',
				icon: IconUsers,
				children: [
					{ id: 'visitor-main', label: 'Main View', href: '/visitorcounter' },
					{ id: 'visitor-report', label: 'Report', href: '/visitorcounter/report' },
					{ id: 'visitor-stats', label: 'Statistics', href: '/visitorcounter/stats' }
				]
			}
		];

		// Add admin-only menu items
		if (isAdmin) {
			items.push({
				id: 'approvals',
				label: 'Approvals',
				icon: IconClipboardCheck,
				href: '/approvals'
			});
			items.push({
				id: 'users',
				label: 'Users',
				icon: IconUser,
				href: '/users'
			});
		}

		return items;
	});
</script>

<!-- <div class="bg-base-200 flex min-h-screen">
	<SideMenu {user} />
	<main class="min-h-screen flex-1">{@render children()}</main>
</div>
 -->

<div>
	<!-- Mobile sidebar overlay -->
	<div class="lg:hidden" aria-modal="true" role="dialog">
		<!-- Backdrop -->
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<!-- svelte-ignore element_invalid_self_closing_tag -->
		<div
			class="fixed inset-0 z-40 bg-black/50 transition-opacity"
			class:opacity-0={!sidebarOpen}
			class:pointer-events-none={!sidebarOpen}
			onclick={closeSidebar}
		/>
		<!-- Panel -->
		<div
			class="bg-base-200 fixed inset-y-0 left-0 z-50 w-64 transform shadow-xl transition-transform duration-300 ease-in-out"
			class:-translate-x-full={!sidebarOpen}
			class:translate-x-0={sidebarOpen}
		>
			<div class="flex h-14 items-center justify-between px-4">
				<strong class="text-sm uppercase">Menu</strong>
				<button class="btn btn-ghost btn-xs" onclick={closeSidebar} aria-label="Close sidebar"
					>X</button
				>
			</div>
			<SideMenu items={menuItems()} user={data.user} />
		</div>
	</div>

	<!-- Static sidebar for desktop -->
	<div
		class="hidden transition-all duration-300 lg:fixed lg:inset-y-0 lg:z-40 lg:flex lg:flex-col"
		class:lg:w-64={!sidebarCollapsed}
		class:lg:w-16={sidebarCollapsed}
	>
		<div class="border-base-300 bg-base-200 flex grow flex-col overflow-y-auto border-r">
			<SideMenu items={menuItems()} user={data.user} bind:collapsed={sidebarCollapsed} />
		</div>
	</div>

	<!-- Main area -->
	<div
		class="transition-all duration-300"
		class:lg:pl-64={!sidebarCollapsed}
		class:lg:pl-16={sidebarCollapsed}
	>
		<main class="min-h-[calc(100vh-4rem)] overflow-auto p-4">
			{@render children()}
		</main>
	</div>
</div>
