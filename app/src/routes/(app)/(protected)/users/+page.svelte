<script lang="ts">
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import { enhance } from '$app/forms';
	import { onMount } from 'svelte';
	import Pagination from '$components/Pagination.svelte';
	import { openDrawer, closeDrawer } from '$components/drawer/drawer';
	import { addSuccess, addError } from '$components/toast';

	let { data }: { data: any } = $props();

	// Filter state
	let search = $state('');
	let roleFilter = $state('');
	let statusFilter = $state('');
	let perPage = $state(10);

	// Initialize from data
	$effect(() => {
		search = data.filters.search;
		roleFilter = data.filters.role;
		statusFilter = data.filters.status;
		perPage = data.perPage;
	});

	// Drawer state
	let drawerMode = $state<'create' | 'edit' | null>(null);
	let selectedUserId = $state<string | null>(null);

	// Delete modal state
	let deleteModalOpen = $state(false);
	let deleteConfirmation = $state('');
	let userToDelete = $state<string | null>(null);

	onMount(() => {
		// Load perPage preference from localStorage if not in URL
		if (!$page.url.searchParams.has('perPage')) {
			const saved = localStorage.getItem('usersPerPage');
			if (saved) {
				perPage = parseInt(saved);
			}
		}
	});

	function updateFilters() {
		const url = new URL($page.url);
		url.searchParams.set('page', '1'); // Reset to first page

		if (search) {
			url.searchParams.set('search', search);
		} else {
			url.searchParams.delete('search');
		}

		if (roleFilter) {
			url.searchParams.set('role', roleFilter);
		} else {
			url.searchParams.delete('role');
		}

		if (statusFilter) {
			url.searchParams.set('status', statusFilter);
		} else {
			url.searchParams.delete('status');
		}

		url.searchParams.set('perPage', perPage.toString());

		goto(url.toString(), { keepFocus: true });
	}

	function updatePerPage(newValue: number) {
		perPage = newValue;
		localStorage.setItem('usersPerPage', newValue.toString());
		updateFilters();
	}

	function handleCreateUser() {
		drawerMode = 'create';
		selectedUserId = null;
		openDrawer();
	}

	function handleEditUser(userId: string) {
		drawerMode = 'edit';
		selectedUserId = userId;
		openDrawer();
	}

	function openDeleteModal(userId: string) {
		userToDelete = userId;
		deleteConfirmation = '';
		deleteModalOpen = true;
	}

	function closeDeleteModal() {
		deleteModalOpen = false;
		userToDelete = null;
		deleteConfirmation = '';
	}

	function getRoleBadgeClass(role: string): string {
		return role === 'admin' ? 'badge-error' : 'badge-primary';
	}

	function getStatusBadgeClass(status: string): string {
		switch (status) {
			case 'active':
				return 'badge-success';
			case 'deleted':
				return 'badge-error';
			case 'locked':
				return 'badge-warning';
			default:
				return 'badge-ghost';
		}
	}
</script>

<div class="bg-base-200 min-h-screen px-4 py-10 sm:px-6 lg:px-8">
	<div class="mx-auto max-w-7xl">
		<!-- Header -->
		<div class="mb-8 flex items-center justify-between">
			<div>
				<h1 class="text-3xl font-semibold">User Management</h1>
				<p class="text-base-content/70">Manage all users, roles, and permissions</p>
			</div>
			<button class="btn btn-primary" onclick={handleCreateUser}>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					fill="none"
					viewBox="0 0 24 24"
					stroke-width="1.5"
					stroke="currentColor"
					class="h-5 w-5"
				>
					<path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
				</svg>
				Create User
			</button>
		</div>

		<!-- Filters -->
		<div class="card bg-base-100 mb-6 shadow">
			<div class="card-body">
				<div class="grid gap-4 md:grid-cols-4">
					<!-- Search -->
					<div class="form-control">
						<label class="label" for="search">
							<span class="label-text">Search</span>
						</label>
						<input
							id="search"
							type="text"
							placeholder="Search by email, name or ID"
							class="input input-bordered"
							bind:value={search}
							onkeydown={(e) => e.key === 'Enter' && updateFilters()}
						/>
					</div>

					<!-- Role Filter -->
					<div class="form-control">
						<label class="label" for="role-filter">
							<span class="label-text">Role</span>
						</label>
						<select
							id="role-filter"
							class="select select-bordered"
							bind:value={roleFilter}
							onchange={updateFilters}
						>
							<option value="">All Roles</option>
							<option value="user">User</option>
							<option value="admin">Admin</option>
						</select>
					</div>

					<!-- Status Filter -->
					<div class="form-control">
						<label class="label" for="status-filter">
							<span class="label-text">Status</span>
						</label>
						<select
							id="status-filter"
							class="select select-bordered"
							bind:value={statusFilter}
							onchange={updateFilters}
						>
							<option value="">All Statuses</option>
							<option value="active">Active</option>
							<option value="deleted">Deleted</option>
							<option value="locked">Locked</option>
						</select>
					</div>

					<!-- Per Page -->
					<div class="form-control">
						<label class="label" for="per-page">
							<span class="label-text">Per Page</span>
						</label>
						<select
							id="per-page"
							class="select select-bordered"
							bind:value={perPage}
							onchange={() => updatePerPage(perPage)}
						>
							<option value={10}>10 per page</option>
							<option value={50}>50 per page</option>
							<option value={100}>100 per page</option>
						</select>
					</div>
				</div>

				<div class="mt-4 flex gap-2">
					<button class="btn btn-sm btn-primary" onclick={updateFilters}>Apply Filters</button>
					<button
						class="btn btn-sm btn-ghost"
						onclick={() => {
							search = '';
							roleFilter = '';
							statusFilter = '';
							updateFilters();
						}}
					>
						Clear
					</button>
				</div>
			</div>
		</div>

		<!-- Users Table -->
		<div class="card bg-base-100 shadow">
			<div class="card-body">
				{#if data.users.length === 0}
					<div class="py-12 text-center">
						<p class="text-base-content/70">No users found</p>
					</div>
				{:else}
					<div class="overflow-x-auto">
						<table class="table-zebra table">
							<thead>
								<tr>
									<th>Email</th>
									<th>Name</th>
									<th>Role</th>
									<th>Status</th>
									<th>Approved</th>
									<th>Verified</th>
									<th>Created</th>
									<th>Actions</th>
								</tr>
							</thead>
							<tbody>
								{#each data.users as user (user.id)}
									<tr>
										<td>{user.expand?.user?.email || 'N/A'}</td>
										<td>{user.expand?.user?.name || 'N/A'}</td>
										<td>
											<div class="badge {getRoleBadgeClass(user.role)}">
												{user.role}
											</div>
										</td>
										<td>
											<div class="badge {getStatusBadgeClass(user.status)}">
												{user.status}
											</div>
										</td>
										<td>
											{#if user.approved}
												<div class="badge badge-success">Yes</div>
											{:else}
												<div class="badge badge-warning">No</div>
											{/if}
										</td>
										<td>
											{#if user.expand?.user?.verified}
												<div class="badge badge-success">Yes</div>
											{:else}
												<div class="badge badge-warning">No</div>
											{/if}
										</td>
										<td>{new Date(user.created).toLocaleDateString()}</td>
										<td>
											<div class="dropdown dropdown-end">
												<button tabindex="0" class="btn btn-ghost btn-sm" aria-label="Actions">
													<svg
														xmlns="http://www.w3.org/2000/svg"
														fill="none"
														viewBox="0 0 24 24"
														stroke-width="1.5"
														stroke="currentColor"
														class="h-5 w-5"
													>
														<path
															stroke-linecap="round"
															stroke-linejoin="round"
															d="M12 6.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 12.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 18.75a.75.75 0 110-1.5.75.75 0 010 1.5z"
														/>
													</svg>
												</button>
												<ul
													class="menu dropdown-content rounded-box bg-base-100 z-10 w-52 p-2 shadow"
												>
													<li>
														<button onclick={() => handleEditUser(user.expand?.user?.id || '')}>
															Edit Permissions
														</button>
													</li>
													{#if user.expand?.user?.id !== data.currentUserId}
														<li>
															<button
																class="text-error"
																onclick={() => openDeleteModal(user.expand?.user?.id || '')}
															>
																Delete User
															</button>
														</li>
													{/if}
												</ul>
											</div>
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>

					<!-- Pagination -->
					<div class="mt-6">
						<Pagination
							currentPage={data.page}
							totalPages={data.totalPages}
							perPage={data.perPage}
						/>
					</div>
				{/if}
			</div>
		</div>
	</div>
</div>

<!-- Delete Confirmation Modal -->
{#if deleteModalOpen}
	<div class="modal modal-open">
		<div class="modal-box">
			<h3 class="text-lg font-bold">Confirm Delete</h3>
			<p class="py-4">
				This will permanently delete the user and all associated data. This action cannot be undone.
			</p>
			<p class="text-warning pb-4 text-sm">Type <strong>DELETE</strong> to confirm:</p>

			<form
				method="POST"
				action="?/hardDelete"
				use:enhance={() => {
					return async ({ result, update }) => {
						if (result.type === 'success') {
							addSuccess('User deleted successfully');
							closeDeleteModal();
						} else if (result.type === 'failure') {
							addError((result.data?.error as string) || 'Failed to delete user');
						}
						await update();
					};
				}}
			>
				<input type="hidden" name="userId" value={userToDelete || ''} />
				<input
					type="text"
					name="confirmation"
					class="input input-bordered w-full"
					placeholder="Type DELETE"
					bind:value={deleteConfirmation}
					autocomplete="off"
				/>

				<div class="modal-action">
					<button type="button" class="btn" onclick={closeDeleteModal}>Cancel</button>
					<button type="submit" class="btn btn-error" disabled={deleteConfirmation !== 'DELETE'}>
						Delete Permanently
					</button>
				</div>
			</form>
		</div>
		<form method="dialog" class="modal-backdrop">
			<button onclick={closeDeleteModal}>close</button>
		</form>
	</div>
{/if}

<!-- Drawer for Create/Edit User -->
{#if drawerMode === 'create'}
	{#await import('$fragments/UserForm.svelte') then UserForm}
		<UserForm.default />
	{/await}
{:else if drawerMode === 'edit' && selectedUserId}
	{#await import('$fragments/UserPermissions.svelte') then UserPermissions}
		<UserPermissions.default userId={selectedUserId} />
	{/await}
{/if}
