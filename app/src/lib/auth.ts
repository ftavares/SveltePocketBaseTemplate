import { z } from 'zod';

export const signUpSchema = z.object({
email: z.string().email('Invalid email address'),
	password: z.string().min(8, 'Password must be at least 8 characters'),
	passwordConfirm: z.string()
}).refine(data => data.password === data.passwordConfirm, {
	message: 'Passwords do not match',
	path: ['passwordConfirm']
});

export const signInSchema = z.object({
email: z.string().email('Invalid email address'),
	password: z.string().min(1, 'Password is required')
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
