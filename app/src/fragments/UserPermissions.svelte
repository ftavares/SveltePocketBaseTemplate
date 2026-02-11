<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/stores';
	import Drawer from '$components/drawer/Drawer.svelte';
	import { closeDrawer } from '$components/drawer/drawer';
	import { addSuccess, addError } from '$components/toast';

	interface Props {
		userId: string;
	}

	let { userId }: Props = $props();

	// Find the user in the data
	const user = $derived($page.data.users?.find((u: any) => u.expand?.user?.id === userId));
	const currentUserId = $derived($page.data.currentUserId);
	const isSelf = $derived(userId === currentUserId);

	// Form states
	let isSubmitting = $state(false);
	let rejectionReason = $state('');
	let showRejectModal = $state(false);

	function handleClose() {
		closeDrawer();
	}
</script>

<Drawer clear={handleClose}>
	{#if user}
		<div class="flex h-full flex-col">
			<!-- Header -->
			<div class="mb-6">
				<h2 class="text-2xl font-semibold">User Permissions</h2>
				<p class="text-base-content/70 text-sm">{user.expand?.user?.email}</p>
			</div>

			<div class="flex-1 space-y-6 overflow-y-auto">
				<!-- Self-Edit Warning -->
				{#if isSelf}
					<div class="alert alert-warning">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-6 w-6 shrink-0 stroke-current"
							fill="none"
							viewBox="0 0 24 24"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
							/>
						</svg>
						<span>You cannot modify your own account settings.</span>
					</div>
				{/if}

				<!-- User Info -->
				<div class="card bg-base-200">
					<div class="card-body">
						<h3 class="card-title text-sm">User Information</h3>
						<div class="space-y-2 text-sm">
							<div class="flex justify-between">
								<span class="text-base-content/70">Name:</span>
								<span class="font-medium">{user.expand?.user?.name || 'N/A'}</span>
							</div>
							<div class="flex justify-between">
								<span class="text-base-content/70">Email:</span>
								<span class="font-medium">{user.expand?.user?.email}</span>
							</div>
							<div class="flex justify-between">
								<span class="text-base-content/70">Created:</span>
								<span class="font-medium">{new Date(user.created).toLocaleDateString()}</span>
							</div>
						</div>
					</div>
				</div>

				<!-- Role Management -->
				<div class="card bg-base-100 shadow">
					<div class="card-body">
						<h3 class="card-title text-sm">Role</h3>
						<div class="flex items-center justify-between">
							<div>
								<div
									class="badge {user.role === 'admin' ? 'badge-error' : 'badge-primary'} badge-lg"
								>
									{user.role}
								</div>
							</div>

							{#if !isSelf}
								<form
									method="POST"
									action="?/changeRole"
									use:enhance={() => {
										isSubmitting = true;
										return async ({ result, update }) => {
											isSubmitting = false;
											if (result.type === 'success') {
												addSuccess('Role updated successfully');
											} else if (result.type === 'failure') {
												addError((result.data?.error as string) || 'Failed to update role');
											}
											await update();
										};
									}}
								>
									<input type="hidden" name="userId" value={userId} />
									<input
										type="hidden"
										name="role"
										value={user.role === 'admin' ? 'user' : 'admin'}
									/>
									<button type="submit" class="btn btn-sm" disabled={isSubmitting}>
										{#if isSubmitting}
											<span class="loading loading-spinner loading-sm"></span>
										{/if}
										{user.role === 'admin' ? 'Revoke Admin' : 'Grant Admin'}
									</button>
								</form>
							{/if}
						</div>
					</div>
				</div>

				<!-- Approval Status -->
				<div class="card bg-base-100 shadow">
					<div class="card-body">
						<h3 class="card-title text-sm">Approval Status</h3>
						<div class="space-y-3">
							<div class="flex items-center justify-between">
								<div>
									<div class="badge {user.approved ? 'badge-success' : 'badge-warning'} badge-lg">
										{user.approved ? 'Approved' : 'Pending'}
									</div>
								</div>

								{#if !user.approved}
									<div class="flex gap-2">
										<form
											method="POST"
											action="?/approve"
											use:enhance={() => {
												isSubmitting = true;
												return async ({ result, update }) => {
													isSubmitting = false;
													if (result.type === 'success') {
														addSuccess('User approved successfully');
													} else if (result.type === 'failure') {
														addError((result.data?.error as string) || 'Failed to approve user');
													}
													await update();
												};
											}}
										>
											<input type="hidden" name="userId" value={userId} />
											<button type="submit" class="btn btn-success btn-sm" disabled={isSubmitting}>
												Approve
											</button>
										</form>

										<button
											type="button"
											class="btn btn-error btn-sm"
											onclick={() => (showRejectModal = true)}
										>
											Reject
										</button>
									</div>
								{/if}
							</div>

							{#if user.approvedAt}
								<p class="text-base-content/70 text-xs">
									Approved on {new Date(user.approvedAt).toLocaleString()}
									{#if user.expand?.approvedBy}
										by {user.expand.approvedBy.email}
									{/if}
								</p>
							{/if}

							{#if user.rejectionReason}
								<div class="alert alert-error">
									<span class="text-sm">Rejection reason: {user.rejectionReason}</span>
								</div>
							{/if}
						</div>
					</div>
				</div>

				<!-- Account Status -->
				<div class="card bg-base-100 shadow">
					<div class="card-body">
						<h3 class="card-title text-sm">Account Status</h3>
						<div class="flex items-center justify-between">
							<div>
								<div
									class="badge badge-lg {user.status === 'active'
										? 'badge-success'
										: user.status === 'locked'
											? 'badge-warning'
											: 'badge-error'}"
								>
									{user.status}
								</div>
							</div>

							{#if !isSelf}
								<form
									method="POST"
									action="?/updateStatus"
									use:enhance={() => {
										isSubmitting = true;
										return async ({ result, update }) => {
											isSubmitting = false;
											if (result.type === 'success') {
												addSuccess('Status updated successfully');
											} else if (result.type === 'failure') {
												addError((result.data?.error as string) || 'Failed to update status');
											}
											await update();
										};
									}}
								>
									<input type="hidden" name="userId" value={userId} />
									<select
										name="status"
										class="select select-bordered select-sm"
										disabled={isSubmitting}
									>
										<option value="active" selected={user.status === 'active'}>Active</option>
										<option value="locked" selected={user.status === 'locked'}>Locked</option>
										<option value="deleted" selected={user.status === 'deleted'}>Deleted</option>
									</select>
									<button type="submit" class="btn btn-sm ml-2" disabled={isSubmitting}>
										Update
									</button>
								</form>
							{/if}
						</div>
					</div>
				</div>

				<!-- Email Verification -->
				<div class="card bg-base-100 shadow">
					<div class="card-body">
						<h3 class="card-title text-sm">Email Verification</h3>
						<div
							class="badge {user.expand?.user?.verified
								? 'badge-success'
								: 'badge-warning'} badge-lg"
						>
							{user.expand?.user?.verified ? 'Verified' : 'Not Verified'}
						</div>
					</div>
				</div>
			</div>

			<!-- Actions -->
			<div class="mt-6">
				<button type="button" class="btn btn-ghost w-full" onclick={handleClose}> Close </button>
			</div>
		</div>
	{:else}
		<div class="flex h-full items-center justify-center">
			<p class="text-base-content/70">User not found</p>
		</div>
	{/if}
</Drawer>

<!-- Reject Modal -->
{#if showRejectModal}
	<div class="modal modal-open">
		<div class="modal-box">
			<h3 class="text-lg font-bold">Reject User</h3>
			<p class="py-4 text-sm">Please provide a reason for rejecting this user:</p>

			<form
				method="POST"
				action="?/reject"
				use:enhance={() => {
					isSubmitting = true;
					return async ({ result, update }) => {
						isSubmitting = false;
						if (result.type === 'success') {
							addSuccess('User rejected successfully');
							showRejectModal = false;
							rejectionReason = '';
						} else if (result.type === 'failure') {
							addError((result.data?.error as string) || 'Failed to reject user');
						}
						await update();
					};
				}}
			>
				<input type="hidden" name="userId" value={userId} />
				<textarea
					name="reason"
					class="textarea textarea-bordered w-full"
					placeholder="Reason for rejection..."
					rows="4"
					bind:value={rejectionReason}
					required
				></textarea>

				<div class="modal-action">
					<button
						type="button"
						class="btn"
						onclick={() => {
							showRejectModal = false;
							rejectionReason = '';
						}}
						disabled={isSubmitting}
					>
						Cancel
					</button>
					<button type="submit" class="btn btn-error" disabled={isSubmitting || !rejectionReason}>
						{#if isSubmitting}
							<span class="loading loading-spinner loading-sm"></span>
						{/if}
						Reject User
					</button>
				</div>
			</form>
		</div>
		<form method="dialog" class="modal-backdrop">
			<button
				onclick={() => {
					showRejectModal = false;
					rejectionReason = '';
				}}>close</button
			>
		</form>
	</div>
{/if}
