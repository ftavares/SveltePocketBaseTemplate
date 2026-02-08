<script lang="ts">
	//import { createEventDispatcher } from 'svelte';
	import { fade } from 'svelte/transition';
	import SuccessIcon from './SuccessIcon.svelte';
	import ErrorIcon from './ErrorIcon.svelte';
	import InfoIcon from './InfoIcon.svelte';
	import CloseIcon from './CloseIcon.svelte';

	let { type = 'error', dismissible = true, children, dismiss } = $props();

	const getArticleClasses = (type: string) => {
		switch (type) {
			case 'error':
				return 'alert-error';
			case 'success':
				return 'alert-success';
			case 'info':
				return 'alert-info';
		}
	};
</script>

<article
	class={`alert ${getArticleClasses(type)} pointer-events-auto mt-0 flex w-80 shadow`}
	role="alert"
	transition:fade
>
	{#if type === 'success'}
		<SuccessIcon width="1.1em" />
	{:else if type === 'error'}
		<ErrorIcon width="1.1em" />
	{:else}
		<InfoIcon width="1.1em" />
	{/if}

	<div class="ml-1">
		{@render children?.()}
	</div>

	{#if dismissible}
		<button class="btn btn-ghost btn-sm btn-circle ml-auto" onclick={() => dismiss('dismiss')}>
			<CloseIcon width="0.8em" />
		</button>
	{/if}
</article>
