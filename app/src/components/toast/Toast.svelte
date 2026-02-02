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
				return 'bg-error text-error-content border-error-content';
			case 'success':
				return 'bg-success text-success-content border-success-content';
			case 'info':
				return 'bg-info text-info-content border-info-content';
		}
	};

	const getButtonClasses = (type: string) => {
		switch (type) {
			case 'error':
				return 'text-error-content';
			case 'success':
				return 'text-success-content';
			case 'info':
				return 'text-info-content';
		}
	};
</script>

<article
	class={`${getArticleClasses(type)} pointer-events-auto mt-0 flex w-80 rounded-md border px-6 py-3`}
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

	<div class="ml-4">
		{@render children?.()}
	</div>

	{#if dismissible}
		<button
			class={`m-0 ml-auto border-0 bg-transparent p-0 ${getButtonClasses(type)}`}
			onclick={() => dismiss('dismiss')}
		>
			<CloseIcon width="0.8em" />
		</button>
	{/if}
</article>
