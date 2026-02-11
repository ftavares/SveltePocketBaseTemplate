
// this file is generated — do not edit it


declare module "svelte/elements" {
	export interface HTMLAttributes<T> {
		'data-sveltekit-keepfocus'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-noscroll'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-preload-code'?:
			| true
			| ''
			| 'eager'
			| 'viewport'
			| 'hover'
			| 'tap'
			| 'off'
			| undefined
			| null;
		'data-sveltekit-preload-data'?: true | '' | 'hover' | 'tap' | 'off' | undefined | null;
		'data-sveltekit-reload'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-replacestate'?: true | '' | 'off' | undefined | null;
	}
}

export {};


declare module "$app/types" {
	export interface AppTypes {
		RouteId(): "/(auth)" | "/(app)/(protected)" | "/(app)" | "/" | "/(app)/(protected)/account" | "/api" | "/api/verify-email" | "/(app)/(protected)/approvals" | "/(auth)/auth" | "/(auth)/forgot-password" | "/(auth)/pending-approval" | "/(auth)/reset-password" | "/(app)/(protected)/users" | "/(auth)/verify-email";
		RouteParams(): {
			
		};
		LayoutParams(): {
			"/(auth)": Record<string, never>;
			"/(app)/(protected)": Record<string, never>;
			"/(app)": Record<string, never>;
			"/": Record<string, never>;
			"/(app)/(protected)/account": Record<string, never>;
			"/api": Record<string, never>;
			"/api/verify-email": Record<string, never>;
			"/(app)/(protected)/approvals": Record<string, never>;
			"/(auth)/auth": Record<string, never>;
			"/(auth)/forgot-password": Record<string, never>;
			"/(auth)/pending-approval": Record<string, never>;
			"/(auth)/reset-password": Record<string, never>;
			"/(app)/(protected)/users": Record<string, never>;
			"/(auth)/verify-email": Record<string, never>
		};
		Pathname(): "/" | "/account" | "/account/" | "/api" | "/api/" | "/api/verify-email" | "/api/verify-email/" | "/approvals" | "/approvals/" | "/auth" | "/auth/" | "/forgot-password" | "/forgot-password/" | "/pending-approval" | "/pending-approval/" | "/reset-password" | "/reset-password/" | "/users" | "/users/" | "/verify-email" | "/verify-email/";
		ResolvedPathname(): `${"" | `/${string}`}${ReturnType<AppTypes['Pathname']>}`;
		Asset(): "/robots.txt" | string & {};
	}
}