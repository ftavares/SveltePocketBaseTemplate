<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<div class="bg-base-200 min-h-screen px-4 py-10">
	<div class="mx-auto w-full max-w-2xl">
		<div class="card bg-base-100 shadow-xl">
			<div class="card-body gap-6">
				{#if !data.status.verified}
					<div class="space-y-4 text-center">
						<h1 class="text-2xl font-semibold">Verify Your Email</h1>
						<p class="text-base-content/70">
							Please verify your email address ({data.email}) to proceed with account setup.
						</p>
						<div class="alert alert-info">
							<span>
								A verification link has been sent to your email. Click the link to verify your
								account.
							</span>
						</div>
					</div>
				{:else if !data.status.approved}
					<div class="space-y-4">
						<h1 class="text-center text-2xl font-semibold">Pending Admin Approval</h1>
						<p class="text-base-content/70 text-center">
							Your email has been verified. An administrator will review your account shortly.
						</p>

						<div class="flex flex-col gap-2 sm:flex-row sm:justify-center">
							<div class="badge badge-success gap-2">Email verified</div>
							<div class="badge badge-info gap-2">Awaiting admin review</div>
						</div>

						<div class="alert alert-info">
							<span>
								This typically takes 24-48 hours. You'll receive an email notification once your
								account is approved.
							</span>
						</div>
					</div>
				{:else}
					<div class="space-y-4 text-center">
						<h1 class="text-2xl font-semibold">Account Approved</h1>
						<p class="text-base-content/70">
							Congratulations! Your account has been approved by an administrator.
						</p>

						<p class="text-base-content/70 text-sm">
							Approved on: {data.status.approvedAt
								? new Date(data.status.approvedAt).toLocaleDateString('en-US', {
										year: 'numeric',
										month: 'long',
										day: 'numeric',
										hour: '2-digit',
										minute: '2-digit'
									})
								: 'Unknown'}
						</p>

						<a href="/account" class="btn btn-primary w-full">Continue to Dashboard</a>
					</div>
				{/if}

				{#if data.status.rejectionReason}
					<div class="border-base-300 space-y-3 border-t pt-6">
						<div class="alert alert-error">
							<div>
								<h3 class="font-semibold">Application Not Approved</h3>
								<p class="text-sm">{data.status.rejectionReason}</p>
							</div>
						</div>

						<div>
							<p class="text-base-content/70 mb-2 text-sm">
								If you believe this is a mistake, please contact support.
							</p>
							<a href="mailto:support@example.com" class="link link-primary text-sm">
								Contact Support
							</a>
						</div>
					</div>
				{/if}

				<form method="POST" action="?/signOut" class="pt-2">
					<button type="submit" class="btn btn-outline w-full">Sign Out</button>
				</form>
			</div>
		</div>
	</div>
</div>
