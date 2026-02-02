import { writable } from 'svelte/store';
import ToastModel from './ToastModel';

export const toasts = writable<ToastModel[]>([]);

export const addToast = (toast: ToastModel) => {
	// Create a unique ID so we can easily find/remove it
	// if it is dismissible/has a timeout.

	const id = Math.floor(Math.random() * 10000);

	// Push the toast to the top of the list of toasts
	toasts.update((all) => [{ ...toast, id }, ...all]);

	// If toast is dismissible, dismiss it after "timeout" amount of time.
	if (toast.timeout) setTimeout(() => dismissToast(id), toast.timeout);
};

export const addSuccess = (message: string) => {
	const toast = new ToastModel();

	toast.type = 'success';
	toast.message = message;

	addToast(toast);
};

export const addError = (message: string) => {
	const toast = new ToastModel();

	toast.type = 'error';
	toast.message = message;

	addToast(toast);
};

export const addInfo = (message: string) => {
	const toast = new ToastModel();

	toast.type = 'info';
	toast.message = message;

	addToast(toast);
};

export const dismissToast = (id: number) => {
	toasts.update((all) => all.filter((t) => t.id !== id));
};
