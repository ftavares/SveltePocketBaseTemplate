<script lang="ts">
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';

	interface Props {
		currentPage: number;
		totalPages: number;
		perPage?: number;
	}

	let { currentPage = 1, totalPages = 1, perPage }: Props = $props();

	function goToPage(pageNum: number) {
		const url = new URL($page.url);
		url.searchParams.set('page', pageNum.toString());
		goto(url.toString(), { keepFocus: true, noScroll: true });
	}

	// Generate page numbers to display with ellipsis
	const pageNumbers = $derived(() => {
		const pages: (number | string)[] = [];
		const delta = 2; // Number of pages to show around current page

		if (totalPages <= 7) {
			// Show all pages if total is small
			for (let i = 1; i <= totalPages; i++) {
				pages.push(i);
			}
		} else {
			// Always show first page
			pages.push(1);

			// Calculate range around current page
			const start = Math.max(2, currentPage - delta);
			const end = Math.min(totalPages - 1, currentPage + delta);

			// Add ellipsis after first page if needed
			if (start > 2) {
				pages.push('...');
			}

			// Add pages around current page
			for (let i = start; i <= end; i++) {
				pages.push(i);
			}

			// Add ellipsis before last page if needed
			if (end < totalPages - 1) {
				pages.push('...');
			}

			// Always show last page
			pages.push(totalPages);
		}

		return pages;
	});
</script>

<div class="flex items-center justify-between gap-4">
	<div class="text-base-content/70 text-sm">
		Page {currentPage} of {totalPages}
	</div>

	<div class="join">
		<button
			class="btn btn-sm join-item"
			disabled={currentPage === 1}
			onclick={() => goToPage(currentPage - 1)}
			aria-label="Previous page"
		>
			«
		</button>

		{#each pageNumbers() as pageNum}
			{#if pageNum === '...'}
				<button class="btn btn-sm join-item btn-disabled">...</button>
			{:else}
				<button
					class="btn btn-sm join-item {pageNum === currentPage ? 'btn-active' : ''}"
					onclick={() => goToPage(pageNum as number)}
				>
					{pageNum}
				</button>
			{/if}
		{/each}

		<button
			class="btn btn-sm join-item"
			disabled={currentPage === totalPages}
			onclick={() => goToPage(currentPage + 1)}
			aria-label="Next page"
		>
			»
		</button>
	</div>
</div>
