<script lang="ts">
	import Toast from './Toast.svelte';
	import { dismissToast, toasts } from './store';
</script>

{#if $toasts}
	<section class="toast toast-end toast-bottom pointer-events-none z-[1000]">
		{#each $toasts as toast, index (toast.id)}
			<Toast
				type={toast.type}
				dismissible={toast.dismissible}
				dismiss={() => dismissToast(toast.id)}>{toast.message}</Toast
			>
		{/each}
	</section>
{/if}
