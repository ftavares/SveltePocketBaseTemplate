<script lang="ts">
	import Toast from './Toast.svelte';
	import { dismissToast, toasts } from './store';
</script>

{#if $toasts}
	<section
		class="pointer-events-none fixed bottom-0 left-0 z-[1000] my-4 flex w-full flex-col items-end justify-end px-4"
	>
		{#each $toasts as toast, index (toast.id)}
			<Toast
				type={toast.type}
				dismissible={toast.dismissible}
				dismiss={() => dismissToast(toast.id)}>{toast.message}</Toast
			>
		{/each}
	</section>
{/if}
