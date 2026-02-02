import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Page from './+page.svelte';

describe('auth/+page.svelte', () => {
	it('should render sign in form by default', async () => {
		render(Page, { props: { data: {} } });

		const heading = page.getByRole('heading', { level: 2 });
		await expect.element(heading).toBeInTheDocument();
		
		const emailInput = page.getByLabelText(/email/i);
		await expect.element(emailInput).toBeInTheDocument();
		
		const passwordInput = page.getByLabelText(/password/i);
		await expect.element(passwordInput).toBeInTheDocument();
	});

	it('should display error message if provided', async () => {
		render(Page, { props: { data: { error: 'Invalid credentials' } } });

		const errorText = page.getByText('Invalid credentials');
		await expect.element(errorText).toBeInTheDocument();
	});

	it('should have email and password fields', async () => {
		render(Page, { props: { data: {} } });

		const emailInput = page.getByRole('textbox', { name: /email/i });
		await expect.element(emailInput).toBeInTheDocument();
		
		const passwordInput = page.getByLabelText(/^password$/i);
		await expect.element(passwordInput).toBeInTheDocument();
	});
});
