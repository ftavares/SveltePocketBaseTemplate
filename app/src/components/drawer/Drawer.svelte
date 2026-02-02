<script>
	import { isDrawerOpen, closeDrawer } from './drawer';

	let { children, placement = 'right-0', maxScreenSize = 'max-w-lg', clear = () => {} } = $props();

	let isDrawOpen = $state(false);

	isDrawerOpen.subscribe((newValue) => {
		isDrawOpen = newValue;
	});

	const handleClickAway = () => {
		clear();
		closeDrawer();
	};
</script>

<aside>
	<div
		class="fixed inset-0 z-50 h-full w-full overflow-hidden {isDrawOpen ? 'visible' : 'invisible'}"
	>
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<!-- svelte-ignore element_invalid_self_closing_tag -->
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<div
			class="h-full w-screen cursor-pointer overflow-hidden bg-gray-500 transition-all duration-500 ease-initial {isDrawOpen
				? 'opacity-50'
				: 'opacity-0'}"
			onclick={handleClickAway}
		/>
		<div
			class="absolute {placement} top-0 h-full overflow-y-auto bg-base-100 shadow-xl transition-all duration-500 ease-initial {maxScreenSize} {isDrawOpen
				? 'w-screen'
				: 'w-0'}"
		>
			{@render children?.()}
		</div>
	</div>
</aside>
