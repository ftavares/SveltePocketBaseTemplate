<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ActionData } from './$types';

	export let form: ActionData;

	let loading = false;
	let password = '';
	let passwordConfirm = '';
</script>

<div class="bg-base-200 min-h-screen">
	<div class="hero min-h-screen">
		<div class="hero-content w-full max-w-md flex-col">
			<div class="card bg-base-100 w-full shadow-xl">
				<div class="card-body gap-6">
					<div class="text-center">
						<h2 class="card-title justify-center text-2xl">Reset Password</h2>
						<p class="text-base-content/70 text-sm">Enter your new password below</p>
					</div>

					<form
						class="space-y-4"
						method="POST"
						use:enhance={() => {
							loading = true;
							return async ({ update }) => {
								loading = false;
								await update();
							};
						}}
					>
						<div class="space-y-3">
							<div class="form-control">
								<label for="password" class="label">
									<span class="label-text">New Password</span>
								</label>
								<input
									id="password"
									name="password"
									type="password"
									autocomplete="new-password"
									required
									bind:value={password}
									class="input input-bordered w-full"
									placeholder="New password"
								/>
							</div>

							<div class="form-control">
								<label for="passwordConfirm" class="label">
									<span class="label-text">Confirm New Password</span>
								</label>
								<input
									id="passwordConfirm"
									name="passwordConfirm"
									type="password"
									autocomplete="new-password"
									required
									bind:value={passwordConfirm}
									class="input input-bordered w-full"
									placeholder="Confirm new password"
								/>
							</div>
						</div>

						{#if form?.error}
							<div class="alert alert-error">
								<span>{form.error}</span>
							</div>
						{/if}

						{#if form?.errors}
							<div class="alert alert-error">
								<div>
									{#if form.errors.password}
										<p>{form.errors.password[0]}</p>
									{/if}
									{#if form.errors.passwordConfirm}
										<p>{form.errors.passwordConfirm[0]}</p>
									{/if}
								</div>
							</div>
						{/if}

						<button type="submit" disabled={loading} class:loading class="btn btn-primary w-full">
							{loading ? 'Resetting...' : 'Reset Password'}
						</button>
					</form>
				</div>
			</div>
		</div>
	</div>
</div>
