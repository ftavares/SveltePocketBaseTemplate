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

<div class="bg-base-200 min-h-screen px-4 py-10 sm:px-6 lg:px-8">
	<div class="mx-auto max-w-7xl">
		<div class="mb-8 space-y-2">
			<h1 class="text-3xl font-semibold">User Approval Management</h1>
			<p class="text-base-content/70">
				Review and approve new user registrations that have completed email verification
			</p>
		</div>

		{#if data.error}
			<div class="alert alert-error mb-6" role="alert">
				<span>{data.error}</span>
			</div>
		{/if}

		{#if data.pendingApprovals.length === 0}
			<div class="card bg-base-100 shadow">
				<div class="card-body items-center text-center">
					<h3 class="card-title">No pending approvals</h3>
					<p class="text-base-content/70">All registered users have been reviewed</p>
				</div>
			</div>
		{:else}
			<div class="space-y-4">
				{#each data.pendingApprovals as pendingApproval (pendingApproval.id)}
					<div class="card bg-base-100 shadow">
						<div class="card-body gap-4">
							<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
								<div class="flex-1">
									<h3 class="text-lg font-semibold">{pendingApproval.email}</h3>
									<p class="text-base-content/70 text-sm">
										Registered: {new Date(pendingApproval.created).toLocaleDateString('en-US', {
											year: 'numeric',
											month: 'short',
											day: 'numeric',
											hour: '2-digit',
											minute: '2-digit'
										})}
									</p>

									{#if pendingApproval.rejectionReason}
										<div class="alert alert-warning mt-3">
											<span>
												Previously rejected: {pendingApproval.rejectionReason}
											</span>
										</div>
									{/if}
								</div>

								<div class="flex gap-2">
									<form method="POST" action="?/approve">
										<input type="hidden" name="userId" value={pendingApproval.userId} />
										<button type="submit" disabled={isSubmitting} class="btn btn-success">
											Approve
										</button>
									</form>

									<button
										type="button"
										onclick={() => openRejectModal(pendingApproval.userId)}
										disabled={isSubmitting}
										class="btn btn-error"
									>
										Reject
									</button>
								</div>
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
	<div class="modal modal-open">
		<div class="modal-box">
			<h2 class="text-lg font-semibold">Reject User Registration</h2>

			<form
				method="POST"
				action="?/reject"
				onsubmit={() => {
					isSubmitting = true;
				}}
				class="mt-4 space-y-4"
			>
				<input type="hidden" name="userId" value={selectedUser} />

				<div class="form-control">
					<label for="reason" class="label">
						<span class="label-text">Reason for rejection (required)</span>
					</label>
					<textarea
						id="reason"
						name="reason"
						bind:value={rejectionReason}
						required
						placeholder="e.g., Domain not approved, Duplicate account, Suspicious activity"
						class="textarea textarea-bordered w-full"
						rows={4}
					></textarea>
				</div>

				<div class="modal-action">
					<button type="button" onclick={closeRejectModal} class="btn btn-ghost"> Cancel </button>
					<button
						type="submit"
						disabled={isSubmitting || !rejectionReason.trim()}
						class:loading={isSubmitting}
						class="btn btn-error"
					>
						{isSubmitting ? 'Rejecting...' : 'Reject User'}
					</button>
				</div>
			</form>
		</div>
		<div class="modal-backdrop">
			<button type="button" onclick={closeRejectModal}>close</button>
		</div>
	</div>
{/if}
