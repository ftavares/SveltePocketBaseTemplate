<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<div
	class="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-12 sm:px-6 lg:px-8 dark:from-gray-900 dark:to-gray-800"
>
	<div class="w-full max-w-md">
		<div class="rounded-lg bg-white p-8 shadow-lg dark:bg-gray-800">
			<!-- Pending Status -->
			{#if !data.status.verified}
				<div class="text-center">
					<div class="mb-4 flex justify-center">
						<div class="relative">
							<div class="absolute inset-0 rounded-full bg-yellow-400 opacity-10"></div>
							<svg
								class="h-16 w-16 text-yellow-600"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
								/>
							</svg>
						</div>
					</div>

					<h1 class="mb-2 text-2xl font-bold text-gray-900 dark:text-white">Verify Your Email</h1>
					<p class="mb-6 text-gray-600 dark:text-gray-400">
						Please verify your email address ({data.email}) to proceed with account setup.
					</p>

					<div
						class="mb-6 rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-700 dark:bg-blue-900"
					>
						<p class="text-sm text-blue-800 dark:text-blue-200">
							A verification link has been sent to your email. Click the link to verify your
							account.
						</p>
					</div>
				</div>
			{:else if !data.status.approved}
				<div class="text-center">
					<div class="mb-4 flex justify-center">
						<div class="relative">
							<div class="absolute inset-0 rounded-full bg-blue-400 opacity-10"></div>
							<svg
								class="h-16 w-16 text-blue-600"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
								/>
							</svg>
						</div>
					</div>

					<h1 class="mb-2 text-2xl font-bold text-gray-900 dark:text-white">
						Pending Admin Approval
					</h1>
					<p class="mb-6 text-gray-600 dark:text-gray-400">
						Your email has been verified. An administrator will review your account shortly.
					</p>

					<div class="mb-8 space-y-4">
						<div class="flex items-center gap-3 text-gray-700 dark:text-gray-300">
							<svg class="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
								<path
									fill-rule="evenodd"
									d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
									clip-rule="evenodd"
								/>
							</svg>
							<span>Email verified</span>
						</div>
						<div class="flex items-center gap-3 text-gray-700 dark:text-gray-300">
							<svg
								class="h-5 w-5 text-blue-500"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
								/>
							</svg>
							<span>Awaiting admin review</span>
						</div>
					</div>

					<div
						class="mb-8 rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-700 dark:bg-blue-900"
					>
						<p class="text-sm text-blue-800 dark:text-blue-200">
							This typically takes 24-48 hours. You'll receive an email notification once your
							account is approved.
						</p>
					</div>
				</div>
			{:else}
				<div class="text-center">
					<div class="mb-4 flex justify-center">
						<div class="relative">
							<div class="absolute inset-0 rounded-full bg-green-400 opacity-10"></div>
							<svg class="h-16 w-16 text-green-600" fill="currentColor" viewBox="0 0 20 20">
								<path
									fill-rule="evenodd"
									d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
									clip-rule="evenodd"
								/>
							</svg>
						</div>
					</div>

					<h1 class="mb-2 text-2xl font-bold text-gray-900 dark:text-white">Account Approved!</h1>
					<p class="mb-6 text-gray-600 dark:text-gray-400">
						Congratulations! Your account has been approved by an administrator.
					</p>

					<div class="mb-8 space-y-3">
						<p class="text-sm text-gray-600 dark:text-gray-400">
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
					</div>

					<a
						href="/account"
						class="mb-4 inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition-colors hover:bg-blue-700"
					>
						<svg class="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M13 10V3L4 14h7v7l9-11h-7z"
							/>
						</svg>
						Continue to Dashboard
					</a>
				</div>
			{/if}

			{#if data.status.rejectionReason}
				<div class="mt-8 border-t border-gray-200 pt-6 dark:border-gray-700">
					<div
						class="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-700 dark:bg-red-900"
					>
						<div class="flex gap-3">
							<svg
								class="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600 dark:text-red-400"
								fill="currentColor"
								viewBox="0 0 20 20"
							>
								<path
									fill-rule="evenodd"
									d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
									clip-rule="evenodd"
								/>
							</svg>
							<div>
								<h3 class="mb-1 font-medium text-red-800 dark:text-red-200">
									Application Not Approved
								</h3>
								<p class="text-sm text-red-700 dark:text-red-300">
									{data.status.rejectionReason}
								</p>
							</div>
						</div>
					</div>

					<div class="mt-4">
						<p class="mb-3 text-sm text-gray-600 dark:text-gray-400">
							If you believe this is a mistake, please contact support.
						</p>
						<a
							href="mailto:support@example.com"
							class="inline-flex items-center text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
						>
							<svg class="mr-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
								/>
							</svg>
							Contact Support
						</a>
					</div>
				</div>
			{/if}

			<!-- Sign Out Button -->
			<form
				method="POST"
				action="?/signOut"
				class="mt-8 border-t border-gray-200 pt-6 dark:border-gray-700"
			>
				<button
					type="submit"
					class="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
				>
					Sign Out
				</button>
			</form>
		</div>
	</div>
</div>
