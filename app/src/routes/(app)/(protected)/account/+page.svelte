<script lang="ts">
	import { enhance } from '$app/forms';

	let { data } = $props();
</script>

<div class="bg-base-200 min-h-screen px-4 py-10">
	<div class="mx-auto w-full max-w-3xl">
		<div class="card bg-base-100 shadow-xl">
			<div class="card-body gap-6">
				<h1 class="text-2xl font-semibold">Account</h1>

				<div class="space-y-4">
					<div>
						<div class="text-base-content/70 text-sm font-medium">Email</div>
						<p class="text-base-content">{data.user?.email || 'N/A'}</p>
					</div>

					<div>
						<div class="text-base-content/70 text-sm font-medium">Name</div>
						<p class="text-base-content">{data.user?.name || 'Not set'}</p>
					</div>

					<div class="pt-2">
						<form method="POST" action="?/logout" use:enhance>
							<button type="submit" class="btn btn-error">Sign out</button>
						</form>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>
