import * as universal_hooks from '../../../src/hooks.ts';

export { matchers } from './matchers.js';

export const nodes = [
	() => import('./nodes/0'),
	() => import('./nodes/1'),
	() => import('./nodes/2'),
	() => import('./nodes/3'),
	() => import('./nodes/4'),
	() => import('./nodes/5'),
	() => import('./nodes/6'),
	() => import('./nodes/7'),
	() => import('./nodes/8'),
	() => import('./nodes/9'),
	() => import('./nodes/10'),
	() => import('./nodes/11'),
	() => import('./nodes/12'),
	() => import('./nodes/13'),
	() => import('./nodes/14')
];

export const server_loads = [4];

export const dictionary = {
		"/": [~6],
		"/(app)/(protected)/account": [~7,[2,4],[3]],
		"/(app)/(protected)/approvals": [~8,[2,4],[3]],
		"/(auth)/auth": [~10,[5]],
		"/(auth)/forgot-password": [~11,[5]],
		"/(auth)/pending-approval": [~12,[5]],
		"/(auth)/reset-password": [~13,[5]],
		"/(app)/(protected)/users": [~9,[2,4],[3]],
		"/(auth)/verify-email": [~14,[5]]
	};

export const hooks = {
	handleError: (({ error }) => { console.error(error) }),
	
	reroute: universal_hooks.reroute || (() => {}),
	transport: universal_hooks.transport || {}
};

export const decoders = Object.fromEntries(Object.entries(hooks.transport).map(([k, v]) => [k, v.decode]));
export const encoders = Object.fromEntries(Object.entries(hooks.transport).map(([k, v]) => [k, v.encode]));

export const hash = false;

export const decode = (type, value) => decoders[type](value);

export { default as root } from '../root.js';