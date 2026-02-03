<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let selectedUser: string | null = $state(null);
	let rejectionReason = $state('');
	let isSubmitting = $state(false);
	let showRejectModal = $state(false);

	function openRejectModal(userId: string) {
		selectedUser = userId;
		rejectionReason = '';
		showRejectModal = true;
	}

	function closeRejectModal() {
		showRejectModal = false;
		selectedUser = null;
		rejectionReason = '';
	}
</script>

<div class="min-h-screen bg-gray-50 px-4 py-12 sm:px-6 lg:px-8 dark:bg-gray-900">
	<div class="mx-auto max-w-7xl">
		<!-- Header -->
		<div class="mb-8">
			<h1 class="mb-2 text-4xl font-bold text-gray-900 dark:text-white">
				User Approval Management
			</h1>
			<p class="text-gray-600 dark:text-gray-400">
				Review and approve new user registrations that have completed email verification
			</p>
		</div>

		{#if data.error}
			<div class="mb-6 rounded-md bg-red-50 p-4 dark:bg-red-900" role="alert">
				<p class="text-sm font-medium text-red-800 dark:text-red-200">{data.error}</p>
			</div>
		{/if}

		<!-- Pending Approvals List -->
		{#if data.pendingApprovals.length === 0}
			<div
				class="rounded-lg border border-dashed border-gray-300 bg-white p-12 text-center dark:border-gray-600 dark:bg-gray-800"
			>
				<svg
					class="mx-auto h-12 w-12 text-gray-400"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
					/>
				</svg>
				<h3 class="mt-4 text-lg font-medium text-gray-900 dark:text-white">No pending approvals</h3>
				<p class="mt-2 text-sm text-gray-600 dark:text-gray-400">
					All registered users have been reviewed
				</p>
			</div>
		{:else}
			<div class="space-y-4">
				{#each data.pendingApprovals as pendingApproval (pendingApproval.id)}
					<div
						class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
					>
						<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
							<div class="flex-1">
								<h3 class="text-lg font-medium text-gray-900 dark:text-white">
									{pendingApproval.email}
								</h3>
								<p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
									Registered: {new Date(pendingApproval.created).toLocaleDateString('en-US', {
										year: 'numeric',
										month: 'short',
										day: 'numeric',
										hour: '2-digit',
										minute: '2-digit'
									})}
								</p>

								{#if pendingApproval.rejectionReason}
									<div class="mt-3 rounded-md bg-yellow-50 p-3 dark:bg-yellow-900">
										<p class="text-sm text-yellow-800 dark:text-yellow-200">
											<strong>Previously rejected:</strong>
											{pendingApproval.rejectionReason}
										</p>
									</div>
								{/if}
							</div>

							<div class="flex gap-2">
								<form method="POST" action="?/approve" class="inline">
									<input type="hidden" name="userId" value={pendingApproval.userId} />
									<button
										type="submit"
										disabled={isSubmitting}
										class="inline-flex items-center rounded-lg bg-green-600 px-4 py-2 text-white transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
									>
										<svg class="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path
												stroke-linecap="round"
												stroke-linejoin="round"
												stroke-width="2"
												d="M5 13l4 4L19 7"
											/>
										</svg>
										Approve
									</button>
								</form>

								<button
									type="button"
									onclick={() => openRejectModal(pendingApproval.userId)}
									disabled={isSubmitting}
									class="inline-flex items-center rounded-lg bg-red-600 px-4 py-2 text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
								>
									<svg class="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											stroke-width="2"
											d="M6 18L18 6M6 6l12 12"
										/>
									</svg>
									Reject
								</button>
							</div>
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</div>

<!-- Rejection Modal -->
{#if showRejectModal && selectedUser}
	<div class="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black p-4">
		<div class="w-full max-w-md rounded-lg bg-white shadow-lg dark:bg-gray-800">
			<div class="p-6">
				<h2 class="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
					Reject User Registration
				</h2>

				<form
					method="POST"
					action="?/reject"
					onsubmit={() => {
						isSubmitting = true;
					}}
				>
					<input type="hidden" name="userId" value={selectedUser} />

					<div class="mb-4">
						<label
							for="reason"
							class="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
						>
							Reason for rejection (required)
						</label>
						<textarea
							id="reason"
							name="reason"
							bind:value={rejectionReason}
							required
							placeholder="e.g., Domain not approved, Duplicate account, Suspicious activity"
							class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
							rows={4}
						></textarea>
					</div>

					<div class="flex justify-end gap-3">
						<button
							type="button"
							onclick={closeRejectModal}
							class="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
						>
							Cancel
						</button>
						<button
							type="submit"
							disabled={isSubmitting || !rejectionReason.trim()}
							class="rounded-lg bg-red-600 px-4 py-2 text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
						>
							{isSubmitting ? 'Rejecting...' : 'Reject User'}
						</button>
					</div>
				</form>
			</div>
		</div>
	</div>
{/if}
