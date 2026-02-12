<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/stores';
	import { closeDrawer } from '$components/drawer/drawer';
	import { addSuccess, addError } from '$components/toast';

	interface Props {
		userId: string;
	}

	let { userId }: Props = $props();

	const user = $derived($page.data.users?.find((u: any) => u.expand?.user?.id === userId));
	const currentUserId = $derived($page.data.currentUserId);
	const isSelf = $derived(userId === currentUserId);

	let name = $state('');
	let roles = $state<Array<'user' | 'admin'>>(['user']);
	let status = $state<'active' | 'locked' | 'deleted'>('active');
	let approved = $state(false);
	let verified = $state(false);
	let rejectionReason = $state('');
	let isSubmitting = $state(false);

	$effect(() => {
		if (!user) {
			return;
		}

		name = user.expand?.user?.name ?? '';
		const roleValue = user.role as unknown;
		const roleList = Array.isArray(roleValue)
			? roleValue
			: typeof roleValue === 'string' && roleValue.length > 0
				? [roleValue]
				: [];
		roles = roleList.filter((roleItem) => roleItem === 'user' || roleItem === 'admin');
		status = (user.status as 'active' | 'locked' | 'deleted') ?? 'active';
		approved = Boolean(user.approved);
		verified = Boolean(user.expand?.user?.verified);
		rejectionReason = user.rejectionReason ?? '';
	});

	const requiresRejectionReason = $derived(!approved);
	const hasRejectionReason = $derived(rejectionReason.trim().length > 0);
	const isFormInvalid = $derived(
		!name.trim() || roles.length === 0 || (requiresRejectionReason && !hasRejectionReason)
	);
	const isFormDisabled = $derived(isSelf || isSubmitting);

	function handleClose() {
		closeDrawer();
	}

	function toggleRole(roleValue: 'user' | 'admin', checked: boolean) {
		if (checked) {
			roles = roles.includes(roleValue) ? roles : [...roles, roleValue];
			return;
		}

		roles = roles.filter((roleItem) => roleItem !== roleValue);
	}
</script>

{#if user}
	<div class="flex h-full flex-col p-5">
		<div class="mb-6">
			<h2 class="text-2xl font-semibold">Edit User</h2>
			<p class="text-base-content/70 text-sm">Update user details except email</p>
		</div>

		{#if isSelf}
			<div class="alert alert-warning mb-4">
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

		<form
			class="form-control flex flex-1 flex-col gap-4"
			method="POST"
			action="?/updateUser"
			use:enhance={() => {
				if (isFormInvalid) {
					return async ({ update }) => {
						await update({ reset: false });
					};
				}

				isSubmitting = true;

				return async ({ result, update }) => {
					isSubmitting = false;

					if (result.type === 'success') {
						addSuccess('User updated successfully');
						handleClose();
					} else if (result.type === 'failure') {
						addError((result.data?.error as string) || 'Failed to update user');
					}

					await update();
				};
			}}
		>
			<input type="hidden" name="userId" value={userId} />
			<input type="hidden" name="approved" value={approved ? 'true' : 'false'} />
			<input type="hidden" name="verified" value={verified ? 'true' : 'false'} />

			<div class="flex flex-1 flex-col gap-4">
				<fieldset class="fieldset">
					<legend class="fieldset-legend">Email</legend>
					<input
						type="email"
						class="input w-full"
						value={user.expand?.user?.email ?? ''}
						disabled
						readonly
					/>
					<p class="label">Email cannot be changed.</p>
				</fieldset>

				<fieldset class="fieldset">
					<legend class="fieldset-legend">Name <span class="text-error">*</span></legend>
					<input
						id="name"
						name="name"
						type="text"
						class="input w-full"
						bind:value={name}
						required
						disabled={isFormDisabled}
						autocomplete="name"
					/>
				</fieldset>

				<fieldset class="fieldset">
					<legend class="fieldset-legend">Roles <span class="text-error">*</span></legend>
					<div class="flex flex-wrap gap-4">
						<label class="label cursor-pointer gap-2">
							<input
								type="checkbox"
								class="checkbox"
								name="roles"
								value="user"
								checked={roles.includes('user')}
								onchange={(event) =>
									toggleRole('user', (event.currentTarget as HTMLInputElement).checked)}
								disabled={isFormDisabled}
							/>
							<span class="label-text">User</span>
						</label>
						<label class="label cursor-pointer gap-2">
							<input
								type="checkbox"
								class="checkbox"
								name="roles"
								value="admin"
								checked={roles.includes('admin')}
								onchange={(event) =>
									toggleRole('admin', (event.currentTarget as HTMLInputElement).checked)}
								disabled={isFormDisabled}
							/>
							<span class="label-text">Admin</span>
						</label>
					</div>
					{#if roles.length === 0}
						<p class="label text-error">Select at least one role.</p>
					{/if}
				</fieldset>

				<fieldset class="fieldset">
					<legend class="fieldset-legend">Status <span class="text-error">*</span></legend>
					<select
						id="status"
						name="status"
						class="select w-full"
						bind:value={status}
						required
						disabled={isFormDisabled}
					>
						<option value="active">Active</option>
						<option value="locked">Locked</option>
						<option value="deleted">Deleted</option>
					</select>
				</fieldset>

				<fieldset class="fieldset">
					<legend class="fieldset-legend">Approved</legend>
					<div class="flex items-center gap-3">
						<input
							type="checkbox"
							class="toggle toggle-success"
							bind:checked={approved}
							disabled={isFormDisabled}
						/>
						<span class="text-sm">{approved ? 'Approved' : 'Pending'}</span>
					</div>
				</fieldset>

				<fieldset class="fieldset">
					<legend class="fieldset-legend">Verified</legend>
					<div class="flex items-center gap-3">
						<input
							type="checkbox"
							class="toggle toggle-primary"
							bind:checked={verified}
							disabled={isFormDisabled}
						/>
						<span class="text-sm">{verified ? 'Verified' : 'Not verified'}</span>
					</div>
				</fieldset>

				{#if requiresRejectionReason}
					<fieldset class="fieldset">
						<legend class="fieldset-legend"
							>Rejection reason <span class="text-error">*</span></legend
						>
						<textarea
							id="rejection-reason"
							name="rejectionReason"
							class="textarea textarea-bordered w-full"
							placeholder="Reason for rejection..."
							rows="3"
							bind:value={rejectionReason}
							required
							disabled={isFormDisabled}
						></textarea>
						{#if !hasRejectionReason}
							<p class="label text-error">Rejection reason is required when not approved.</p>
						{/if}
					</fieldset>
				{/if}
			</div>

			<div class="mt-6 flex gap-2">
				<button
					type="button"
					class="btn btn-ghost flex-1"
					onclick={handleClose}
					disabled={isSubmitting}
				>
					Cancel
				</button>
				<button
					type="submit"
					class="btn btn-primary flex-1"
					disabled={isFormDisabled || isFormInvalid}
				>
					{#if isSubmitting}
						<span class="loading loading-spinner"></span>
						Saving...
					{:else}
						Save Changes
					{/if}
				</button>
			</div>
		</form>
	</div>
{:else}
	<div class="flex h-full items-center justify-center">
		<p class="text-base-content/70">User not found</p>
	</div>
{/if}
