<script lang="ts">
	import { page } from '$app/stores';

	let { error } = $props();
</script>

<div class="hero bg-base-200 min-h-screen px-4">
	<div class="hero-content w-full max-w-md">
		<div class="card bg-base-100 w-full shadow-xl">
			<div class="card-body items-center gap-4 text-center">
				<h1 class="text-5xl font-semibold">{$page.status || 500}</h1>
				<h2 class="text-xl font-semibold">
					{$page.status === 404 ? 'Page not found' : 'Something went wrong'}
				</h2>
				<p class="text-base-content/70">{error?.message || 'An unexpected error occurred'}</p>
				<a href="/" class="btn btn-primary">Go back home</a>
			</div>
		</div>
	</div>
</div>
