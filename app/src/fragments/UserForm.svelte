<script lang="ts">
	import { enhance } from '$app/forms';
	import Drawer from '$components/drawer/Drawer.svelte';
	import { closeDrawer } from '$components/drawer/drawer';
	import { addSuccess, addError } from '$components/toast';
	import { z } from 'zod';

	// Client-side validation schema
	const createUserSchema = z.object({
		email: z.string().email('Invalid email address'),
		name: z.string().min(1, 'Name is required'),
		password: z.string().min(8, 'Password must be at least 8 characters'),
		role: z.enum(['user', 'admin'])
	});

	// Form state
	let email = $state('');
	let name = $state('');
	let password = $state('');
	let role = $state<'user' | 'admin'>('user');
	let errors = $state<Record<string, string>>({});
	let isSubmitting = $state(false);

	function validateForm() {
		errors = {};
		const result = createUserSchema.safeParse({ email, name, password, role });

		if (!result.success) {
			const fieldErrors = result.error.flatten().fieldErrors;
			errors = {
				email: fieldErrors.email?.[0] || '',
				name: fieldErrors.name?.[0] || '',
				password: fieldErrors.password?.[0] || '',
				role: fieldErrors.role?.[0] || ''
			};
			return false;
		}

		return true;
	}

	function handleClear() {
		email = '';
		name = '';
		password = '';
		role = 'user';
		errors = {};
	}

	function handleClose() {
		handleClear();
		closeDrawer();
	}
</script>

<Drawer clear={handleClear}>
	<div class="flex h-full flex-col">
		<!-- Header -->
		<div class="mb-6">
			<h2 class="text-2xl font-semibold">Create New User</h2>
			<p class="text-base-content/70 text-sm">Add a new user to the system</p>
		</div>

		<!-- Form -->
		<form
			method="POST"
			action="?/createUser"
			class="flex flex-1 flex-col"
			use:enhance={() => {
				if (!validateForm()) {
					return async ({ update }) => {
						await update({ reset: false });
					};
				}

				isSubmitting = true;

				return async ({ result, update }) => {
					isSubmitting = false;

					if (result.type === 'success') {
						addSuccess('User created successfully');
						handleClose();
					} else if (result.type === 'failure') {
						addError((result.data?.error as string) || 'Failed to create user');
					}

					await update();
				};
			}}
		>
			<div class="flex-1 space-y-4">
				<!-- Email -->
				<div class="form-control">
					<label class="label" for="email">
						<span class="label-text">Email</span>
						<span class="label-text-alt text-error">*</span>
					</label>
					<input
						id="email"
						name="email"
						type="email"
						class="input input-bordered {errors.email ? 'input-error' : ''}"
						placeholder="user@example.com"
						bind:value={email}
						required
						autocomplete="email"
					/>
					{#if errors.email}
						<div class="label">
							<span class="label-text-alt text-error">{errors.email}</span>
						</div>
					{/if}
				</div>

				<!-- Name -->
				<div class="form-control">
					<label class="label" for="name">
						<span class="label-text">Name</span>
						<span class="label-text-alt text-error">*</span>
					</label>
					<input
						id="name"
						name="name"
						type="text"
						class="input input-bordered {errors.name ? 'input-error' : ''}"
						placeholder="John Doe"
						bind:value={name}
						required
						autocomplete="name"
					/>
					{#if errors.name}
						<div class="label">
							<span class="label-text-alt text-error">{errors.name}</span>
						</div>
					{/if}
				</div>

				<!-- Password -->
				<div class="form-control">
					<label class="label" for="password">
						<span class="label-text">Password</span>
						<span class="label-text-alt text-error">*</span>
					</label>
					<input
						id="password"
						name="password"
						type="password"
						class="input input-bordered {errors.password ? 'input-error' : ''}"
						placeholder="Minimum 8 characters"
						bind:value={password}
						required
						autocomplete="new-password"
					/>
					{#if errors.password}
						<div class="label">
							<span class="label-text-alt text-error">{errors.password}</span>
						</div>
					{/if}
				</div>

				<!-- Role -->
				<div class="form-control">
					<label class="label" for="role">
						<span class="label-text">Role</span>
						<span class="label-text-alt text-error">*</span>
					</label>
					<select
						id="role"
						name="role"
						class="select select-bordered {errors.role ? 'select-error' : ''}"
						bind:value={role}
						required
					>
						<option value="user">User</option>
						<option value="admin">Admin</option>
					</select>
					{#if errors.role}
						<div class="label">
							<span class="label-text-alt text-error">{errors.role}</span>
						</div>
					{/if}
				</div>

				<!-- Info -->
				<div class="alert alert-info">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						fill="none"
						viewBox="0 0 24 24"
						class="h-6 w-6 shrink-0 stroke-current"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
						></path>
					</svg>
					<span class="text-sm">Admin-created users are automatically verified and approved.</span>
				</div>
			</div>

			<!-- Actions -->
			<div class="mt-6 flex gap-2">
				<button
					type="button"
					class="btn btn-ghost flex-1"
					onclick={handleClose}
					disabled={isSubmitting}
				>
					Cancel
				</button>
				<button type="submit" class="btn btn-primary flex-1" disabled={isSubmitting}>
					{#if isSubmitting}
						<span class="loading loading-spinner"></span>
						Creating...
					{:else}
						Create User
					{/if}
				</button>
			</div>
		</form>
	</div>
</Drawer>
