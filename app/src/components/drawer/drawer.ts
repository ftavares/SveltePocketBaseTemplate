import { writable } from 'svelte/store';

const isOpen = writable(false);

export const isDrawerOpen = isOpen;

export const openDrawer: () => void = () => {
	isOpen.set(true);
};

export const closeDrawer: () => void = () => {
	isOpen.set(false);
};
