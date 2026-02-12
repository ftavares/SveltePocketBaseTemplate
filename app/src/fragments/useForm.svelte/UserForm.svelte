<script lang="ts">
	import { enhance } from '$app/forms';
	import { closeDrawer } from '$components/drawer/drawer';
	import { addSuccess, addError } from '$components/toast';
	import { z } from 'zod';

	// Client-side validation schema
	const createUserSchema = z.object({
		email: z.string().email('Invalid email address'),
		name: z.string().min(1, 'Name is required'),
		password: z.string().min(8, 'Password must be at least 8 characters'),
		roles: z.array(z.enum(['user', 'admin'])).min(1, 'Select at least one role')
	});

	// Form state
	let email = $state('');
	let name = $state('');
	let password = $state('');
	let roles = $state<Array<'user' | 'admin'>>(['user']);
	let errors = $state<Record<string, string>>({});
	let isSubmitting = $state(false);

	function toggleRole(roleValue: 'user' | 'admin', checked: boolean) {
		if (checked) {
			roles = roles.includes(roleValue) ? roles : [...roles, roleValue];
			return;
		}

		roles = roles.filter((roleItem) => roleItem !== roleValue);
	}

	function validateForm() {
		errors = {};
		const result = createUserSchema.safeParse({ email, name, password, roles });

		if (!result.success) {
			const fieldErrors = result.error.flatten().fieldErrors;
			errors = {
				email: fieldErrors.email?.[0] || '',
				name: fieldErrors.name?.[0] || '',
				password: fieldErrors.password?.[0] || '',
				roles: fieldErrors.roles?.[0] || ''
			};
			return false;
		}

		return true;
	}

	function handleClear() {
		email = '';
		name = '';
		password = '';
		roles = ['user'];
		errors = {};
	}

	function handleClose() {
		handleClear();
		closeDrawer();
	}
</script>

<div class="flex h-full flex-col p-5">
	<!-- Header -->
	<div class="mb-6">
		<h2 class="text-2xl font-semibold">Create New User</h2>
		<p class="text-base-content/70 text-sm">Add a new user to the system</p>
	</div>

	<!-- Form -->
	<form
		class="form-control flex flex-1 flex-col gap-4"
		method="POST"
		action="?/createUser"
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
		<div class="flex flex-1 flex-col gap-4">
			<!-- Email -->
			<fieldset class="fieldset">
				<legend class="fieldset-legend">Email <span class="text-error">*</span></legend>
				<input
					id="email"
					name="email"
					type="email"
					class="input w-full {errors.email ? 'input-error' : ''}"
					placeholder="user@example.com"
					bind:value={email}
					required
					autocomplete="email"
				/>
				{#if errors.email}
					<p class="label text-error">{errors.email}</p>
				{/if}
			</fieldset>

			<!-- Name -->
			<fieldset class="fieldset">
				<legend class="fieldset-legend">Name <span class="text-error">*</span></legend>
				<input
					id="name"
					name="name"
					type="text"
					class="input w-full {errors.name ? 'input-error' : ''}"
					placeholder="John Doe"
					bind:value={name}
					required
					autocomplete="name"
				/>
				{#if errors.name}
					<p class="label text-error">{errors.name}</p>
				{/if}
			</fieldset>

			<!-- Password -->
			<fieldset class="fieldset">
				<legend class="fieldset-legend">Password <span class="text-error">*</span></legend>
				<input
					id="password"
					name="password"
					type="password"
					class="input w-full {errors.password ? 'input-error' : ''}"
					placeholder="Minimum 8 characters"
					bind:value={password}
					required
					autocomplete="new-password"
				/>
				{#if errors.password}
					<p class="label text-error">{errors.password}</p>
				{/if}
			</fieldset>

			<!-- Roles -->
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
						/>
						<span class="label-text">Admin</span>
					</label>
				</div>
				{#if errors.roles}
					<p class="label text-error">{errors.roles}</p>
				{/if}
			</fieldset>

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
