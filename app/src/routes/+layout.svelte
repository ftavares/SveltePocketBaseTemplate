<script lang="ts">
	import { page } from '$app/stores';
	import { Toast } from '$components';
	import { addError, addInfo, addSuccess } from '$components/toast';
	import '../app.css';

	let lastToastKey = '';

	const showToast = (type: 'success' | 'error' | 'info', message: string) => {
		if (!message) return;

		const nextKey = `${type}:${message}`;
		if (nextKey === lastToastKey) return;

		lastToastKey = nextKey;

		if (type === 'success') {
			addSuccess(message);
			return;
		}

		if (type === 'error') {
			addError(message);
			return;
		}

		addInfo(message);
	};

	$effect(() => {
		const form = $page.form as Record<string, unknown> | null;
		const data = $page.data as Record<string, unknown> | null;

		const formError = typeof form?.error === 'string' ? form.error : '';
		const formMessage = typeof form?.message === 'string' ? form.message : '';
		const formSuccess = typeof form?.success === 'boolean' ? form.success : undefined;

		if (formError) {
			showToast('error', formError);
		}

		if (formMessage) {
			showToast(formSuccess === true ? 'success' : 'info', formMessage);
		}

		const dataError = typeof data?.error === 'string' ? data.error : '';
		const dataMessage = typeof data?.message === 'string' ? data.message : '';

		if (dataError) {
			showToast('error', dataError);
		}

		if (dataMessage) {
			showToast('info', dataMessage);
		}
	});
</script>

<slot />

<Toast.Toasts />
