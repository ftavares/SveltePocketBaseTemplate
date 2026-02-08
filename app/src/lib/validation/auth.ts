import { z } from 'zod';

const emailSchema = z
	.string()
	.trim()
	.min(1, 'Email is required.')
	.email('Enter a valid email address.')
	.max(255, 'Email must be 255 characters or fewer.');

const passwordSchema = z
	.string()
	.min(8, 'Password must be at least 8 characters.')
	.max(72, 'Password must be 72 characters or fewer.')
	.regex(/[A-Z]/, 'Password must contain at least one uppercase letter.')
	.regex(/[a-z]/, 'Password must contain at least one lowercase letter.')
	.regex(/[0-9]/, 'Password must contain at least one number.');

export const signInSchema = z.object({
	email: emailSchema
});

export const signUpSchema = signInSchema
	.extend({
		passwordConfirm: passwordSchema,
		password: passwordSchema
	})
	.superRefine((data, ctx) => {
		if (data.password !== data.passwordConfirm) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				path: ['passwordConfirm'],
				message: 'Passwords do not match.'
			});
		}
	});

export type SignInData = z.infer<typeof signInSchema>;
export type SignUpData = z.infer<typeof signUpSchema>;
