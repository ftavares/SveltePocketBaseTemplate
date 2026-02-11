
// this file is generated — do not edit it


/// <reference types="@sveltejs/kit" />

/**
 * Environment variables [loaded by Vite](https://vitejs.dev/guide/env-and-mode.html#env-files) from `.env` files and `process.env`. Like [`$env/dynamic/private`](https://svelte.dev/docs/kit/$env-dynamic-private), this module cannot be imported into client-side code. This module only includes variables that _do not_ begin with [`config.kit.env.publicPrefix`](https://svelte.dev/docs/kit/configuration#env) _and do_ start with [`config.kit.env.privatePrefix`](https://svelte.dev/docs/kit/configuration#env) (if configured).
 * 
 * _Unlike_ [`$env/dynamic/private`](https://svelte.dev/docs/kit/$env-dynamic-private), the values exported from this module are statically injected into your bundle at build time, enabling optimisations like dead code elimination.
 * 
 * ```ts
 * import { API_KEY } from '$env/static/private';
 * ```
 * 
 * Note that all environment variables referenced in your code should be declared (for example in an `.env` file), even if they don't have a value until the app is deployed:
 * 
 * ```
 * MY_FEATURE_FLAG=""
 * ```
 * 
 * You can override `.env` values from the command line like so:
 * 
 * ```sh
 * MY_FEATURE_FLAG="enabled" npm run dev
 * ```
 */
declare module '$env/static/private' {
	export const NVM_INC: string;
	export const npm_package_devDependencies__tailwindcss_typography: string;
	export const npm_package_dependencies_pocketbase: string;
	export const COREPACK_ROOT: string;
	export const npm_package_devDependencies_prettier: string;
	export const npm_package_devDependencies__eslint_compat: string;
	export const npm_package_scripts_test_e2e: string;
	export const rvm_use_flag: string;
	export const TERM_PROGRAM: string;
	export const ZLE_RPROMPT_INDENT: string;
	export const rvm_bin_path: string;
	export const npm_package_devDependencies_typescript_eslint: string;
	export const npm_package_devDependencies_eslint_plugin_svelte: string;
	export const NODE: string;
	export const INIT_CWD: string;
	export const GEM_HOME: string;
	export const NVM_CD_FLAGS: string;
	export const POSH_SHELL: string;
	export const rvm_quiet_flag: string;
	export const npm_package_devDependencies_typescript: string;
	export const npm_package_devDependencies_prettier_plugin_svelte: string;
	export const npm_config_version_git_tag: string;
	export const SHELL: string;
	export const TERM: string;
	export const rvm_gemstone_url: string;
	export const npm_package_devDependencies_vite: string;
	export const TMPDIR: string;
	export const HOMEBREW_REPOSITORY: string;
	export const IRBRC: string;
	export const rvm_docs_type: string;
	export const npm_package_scripts_lint: string;
	export const npm_config_init_license: string;
	export const CONDA_PROMPT_MODIFIER: string;
	export const TERM_PROGRAM_VERSION: string;
	export const FPATH: string;
	export const WINDOWID: string;
	export const npm_package_dependencies_daisyui: string;
	export const npm_package_scripts_dev: string;
	export const npm_package_scripts_dev_vite: string;
	export const MY_RUBY_HOME: string;
	export const rvm_hook: string;
	export const npm_package_devDependencies__sveltejs_kit: string;
	export const npm_package_private: string;
	export const npm_config_registry: string;
	export const LC_ALL: string;
	export const POWERLINE_COMMAND: string;
	export const npm_package_devDependencies_unplugin_icons: string;
	export const npm_package_devDependencies_globals: string;
	export const NVM_DIR: string;
	export const POSH_SESSION_ID: string;
	export const USER: string;
	export const rvm_gemstone_package_file: string;
	export const npm_package_devDependencies__eslint_js: string;
	export const npm_package_scripts_check_watch: string;
	export const ALACRITTY_SOCKET: string;
	export const COMMAND_MODE: string;
	export const npm_package_devDependencies__inlang_paraglide_js: string;
	export const rvm_path: string;
	export const npm_package_devDependencies__tailwindcss_vite: string;
	export const ALACRITTY_LOG: string;
	export const SSH_AUTH_SOCK: string;
	export const PYENV_VIRTUALENV_DISABLE_PROMPT: string;
	export const __CF_USER_TEXT_ENCODING: string;
	export const npm_package_devDependencies_eslint: string;
	export const npm_package_dependencies_theme_change: string;
	export const rvm_proxy: string;
	export const npm_execpath: string;
	export const VIRTUAL_ENV_DISABLE_PROMPT: string;
	export const rvm_ruby_file: string;
	export const npm_package_devDependencies_svelte: string;
	export const TMUX: string;
	export const rvm_prefix: string;
	export const rvm_silent_flag: string;
	export const npm_package_devDependencies_vitest_browser_svelte: string;
	export const PATH: string;
	export const rvm_ruby_make: string;
	export const npm_config_argv: string;
	export const npm_package_devDependencies__sveltejs_adapter_node: string;
	export const _: string;
	export const npm_config_engine_strict: string;
	export const __CFBundleIdentifier: string;
	export const COREPACK_ENABLE_DOWNLOAD_PROMPT: string;
	export const PWD: string;
	export const npm_package_devDependencies_tailwindcss: string;
	export const npm_package_devDependencies_npm_run_all: string;
	export const npm_package_scripts_preview: string;
	export const npm_lifecycle_event: string;
	export const POSH_SHELL_VERSION: string;
	export const LANG: string;
	export const rvm_sdk: string;
	export const npm_package_devDependencies__sveltejs_vite_plugin_svelte: string;
	export const npm_package_dependencies__iconify_json: string;
	export const npm_package_name: string;
	export const npm_package_scripts_build: string;
	export const npm_config_version_commit_hooks: string;
	export const TMUX_PANE: string;
	export const XPC_FLAGS: string;
	export const npm_package_devDependencies_vitest: string;
	export const npm_package_devDependencies__tailwindcss_forms: string;
	export const npm_config_bin_links: string;
	export const npm_config_wrap_output: string;
	export const npm_package_devDependencies_vite_plugin_devtools_json: string;
	export const npm_package_devDependencies_eslint_config_prettier: string;
	export const XPC_SERVICE_NAME: string;
	export const npm_package_version: string;
	export const rvm_version: string;
	export const npm_package_devDependencies_svelte_check: string;
	export const npm_package_scripts_dev_pb: string;
	export const HOME: string;
	export const SHLVL: string;
	export const rvm_pretty_print_flag: string;
	export const rvm_script_name: string;
	export const npm_package_devDependencies_playwright: string;
	export const npm_package_type: string;
	export const OSTYPE: string;
	export const rvm_ruby_mode: string;
	export const npm_package_scripts_test: string;
	export const npm_config_save_prefix: string;
	export const npm_config_strict_ssl: string;
	export const HOMEBREW_PREFIX: string;
	export const npm_config_version_git_message: string;
	export const LOGNAME: string;
	export const YARN_WRAP_OUTPUT: string;
	export const npm_package_scripts_format: string;
	export const ALACRITTY_WINDOW_ID: string;
	export const rvm_alias_expanded: string;
	export const npm_lifecycle_script: string;
	export const npm_package_dependencies_zod: string;
	export const GEM_PATH: string;
	export const npm_package_devDependencies_prettier_plugin_tailwindcss: string;
	export const TMUX_PLUGIN_MANAGER_PATH: string;
	export const NVM_BIN: string;
	export const rvm_nightly_flag: string;
	export const npm_config_version_git_sign: string;
	export const npm_config_ignore_scripts: string;
	export const npm_config_user_agent: string;
	export const HOMEBREW_CELLAR: string;
	export const INFOPATH: string;
	export const rvm_ruby_make_install: string;
	export const npm_package_devDependencies__vitest_browser_playwright: string;
	export const npm_package_devDependencies__types_node: string;
	export const npm_package_devDependencies__playwright_test: string;
	export const DISPLAY: string;
	export const rvm_niceness: string;
	export const OSLogRateLimit: string;
	export const rvm_ruby_bits: string;
	export const npm_package_scripts_prepare: string;
	export const POSH_THEME: string;
	export const rvm_bin_flag: string;
	export const npm_config_init_version: string;
	export const npm_config_ignore_optional: string;
	export const RUBY_VERSION: string;
	export const rvm_only_path_flag: string;
	export const npm_package_scripts_check: string;
	export const COLORTERM: string;
	export const npm_node_execpath: string;
	export const npm_package_scripts_test_unit: string;
	export const npm_config_version_tag_prefix: string;
	export const NODE_ENV: string;
	export const PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS: string;
}

/**
 * Similar to [`$env/static/private`](https://svelte.dev/docs/kit/$env-static-private), except that it only includes environment variables that begin with [`config.kit.env.publicPrefix`](https://svelte.dev/docs/kit/configuration#env) (which defaults to `PUBLIC_`), and can therefore safely be exposed to client-side code.
 * 
 * Values are replaced statically at build time.
 * 
 * ```ts
 * import { PUBLIC_BASE_URL } from '$env/static/public';
 * ```
 */
declare module '$env/static/public' {
	
}

/**
 * This module provides access to runtime environment variables, as defined by the platform you're running on. For example if you're using [`adapter-node`](https://github.com/sveltejs/kit/tree/main/packages/adapter-node) (or running [`vite preview`](https://svelte.dev/docs/kit/cli)), this is equivalent to `process.env`. This module only includes variables that _do not_ begin with [`config.kit.env.publicPrefix`](https://svelte.dev/docs/kit/configuration#env) _and do_ start with [`config.kit.env.privatePrefix`](https://svelte.dev/docs/kit/configuration#env) (if configured).
 * 
 * This module cannot be imported into client-side code.
 * 
 * ```ts
 * import { env } from '$env/dynamic/private';
 * console.log(env.DEPLOYMENT_SPECIFIC_VARIABLE);
 * ```
 * 
 * > [!NOTE] In `dev`, `$env/dynamic` always includes environment variables from `.env`. In `prod`, this behavior will depend on your adapter.
 */
declare module '$env/dynamic/private' {
	export const env: {
		NVM_INC: string;
		npm_package_devDependencies__tailwindcss_typography: string;
		npm_package_dependencies_pocketbase: string;
		COREPACK_ROOT: string;
		npm_package_devDependencies_prettier: string;
		npm_package_devDependencies__eslint_compat: string;
		npm_package_scripts_test_e2e: string;
		rvm_use_flag: string;
		TERM_PROGRAM: string;
		ZLE_RPROMPT_INDENT: string;
		rvm_bin_path: string;
		npm_package_devDependencies_typescript_eslint: string;
		npm_package_devDependencies_eslint_plugin_svelte: string;
		NODE: string;
		INIT_CWD: string;
		GEM_HOME: string;
		NVM_CD_FLAGS: string;
		POSH_SHELL: string;
		rvm_quiet_flag: string;
		npm_package_devDependencies_typescript: string;
		npm_package_devDependencies_prettier_plugin_svelte: string;
		npm_config_version_git_tag: string;
		SHELL: string;
		TERM: string;
		rvm_gemstone_url: string;
		npm_package_devDependencies_vite: string;
		TMPDIR: string;
		HOMEBREW_REPOSITORY: string;
		IRBRC: string;
		rvm_docs_type: string;
		npm_package_scripts_lint: string;
		npm_config_init_license: string;
		CONDA_PROMPT_MODIFIER: string;
		TERM_PROGRAM_VERSION: string;
		FPATH: string;
		WINDOWID: string;
		npm_package_dependencies_daisyui: string;
		npm_package_scripts_dev: string;
		npm_package_scripts_dev_vite: string;
		MY_RUBY_HOME: string;
		rvm_hook: string;
		npm_package_devDependencies__sveltejs_kit: string;
		npm_package_private: string;
		npm_config_registry: string;
		LC_ALL: string;
		POWERLINE_COMMAND: string;
		npm_package_devDependencies_unplugin_icons: string;
		npm_package_devDependencies_globals: string;
		NVM_DIR: string;
		POSH_SESSION_ID: string;
		USER: string;
		rvm_gemstone_package_file: string;
		npm_package_devDependencies__eslint_js: string;
		npm_package_scripts_check_watch: string;
		ALACRITTY_SOCKET: string;
		COMMAND_MODE: string;
		npm_package_devDependencies__inlang_paraglide_js: string;
		rvm_path: string;
		npm_package_devDependencies__tailwindcss_vite: string;
		ALACRITTY_LOG: string;
		SSH_AUTH_SOCK: string;
		PYENV_VIRTUALENV_DISABLE_PROMPT: string;
		__CF_USER_TEXT_ENCODING: string;
		npm_package_devDependencies_eslint: string;
		npm_package_dependencies_theme_change: string;
		rvm_proxy: string;
		npm_execpath: string;
		VIRTUAL_ENV_DISABLE_PROMPT: string;
		rvm_ruby_file: string;
		npm_package_devDependencies_svelte: string;
		TMUX: string;
		rvm_prefix: string;
		rvm_silent_flag: string;
		npm_package_devDependencies_vitest_browser_svelte: string;
		PATH: string;
		rvm_ruby_make: string;
		npm_config_argv: string;
		npm_package_devDependencies__sveltejs_adapter_node: string;
		_: string;
		npm_config_engine_strict: string;
		__CFBundleIdentifier: string;
		COREPACK_ENABLE_DOWNLOAD_PROMPT: string;
		PWD: string;
		npm_package_devDependencies_tailwindcss: string;
		npm_package_devDependencies_npm_run_all: string;
		npm_package_scripts_preview: string;
		npm_lifecycle_event: string;
		POSH_SHELL_VERSION: string;
		LANG: string;
		rvm_sdk: string;
		npm_package_devDependencies__sveltejs_vite_plugin_svelte: string;
		npm_package_dependencies__iconify_json: string;
		npm_package_name: string;
		npm_package_scripts_build: string;
		npm_config_version_commit_hooks: string;
		TMUX_PANE: string;
		XPC_FLAGS: string;
		npm_package_devDependencies_vitest: string;
		npm_package_devDependencies__tailwindcss_forms: string;
		npm_config_bin_links: string;
		npm_config_wrap_output: string;
		npm_package_devDependencies_vite_plugin_devtools_json: string;
		npm_package_devDependencies_eslint_config_prettier: string;
		XPC_SERVICE_NAME: string;
		npm_package_version: string;
		rvm_version: string;
		npm_package_devDependencies_svelte_check: string;
		npm_package_scripts_dev_pb: string;
		HOME: string;
		SHLVL: string;
		rvm_pretty_print_flag: string;
		rvm_script_name: string;
		npm_package_devDependencies_playwright: string;
		npm_package_type: string;
		OSTYPE: string;
		rvm_ruby_mode: string;
		npm_package_scripts_test: string;
		npm_config_save_prefix: string;
		npm_config_strict_ssl: string;
		HOMEBREW_PREFIX: string;
		npm_config_version_git_message: string;
		LOGNAME: string;
		YARN_WRAP_OUTPUT: string;
		npm_package_scripts_format: string;
		ALACRITTY_WINDOW_ID: string;
		rvm_alias_expanded: string;
		npm_lifecycle_script: string;
		npm_package_dependencies_zod: string;
		GEM_PATH: string;
		npm_package_devDependencies_prettier_plugin_tailwindcss: string;
		TMUX_PLUGIN_MANAGER_PATH: string;
		NVM_BIN: string;
		rvm_nightly_flag: string;
		npm_config_version_git_sign: string;
		npm_config_ignore_scripts: string;
		npm_config_user_agent: string;
		HOMEBREW_CELLAR: string;
		INFOPATH: string;
		rvm_ruby_make_install: string;
		npm_package_devDependencies__vitest_browser_playwright: string;
		npm_package_devDependencies__types_node: string;
		npm_package_devDependencies__playwright_test: string;
		DISPLAY: string;
		rvm_niceness: string;
		OSLogRateLimit: string;
		rvm_ruby_bits: string;
		npm_package_scripts_prepare: string;
		POSH_THEME: string;
		rvm_bin_flag: string;
		npm_config_init_version: string;
		npm_config_ignore_optional: string;
		RUBY_VERSION: string;
		rvm_only_path_flag: string;
		npm_package_scripts_check: string;
		COLORTERM: string;
		npm_node_execpath: string;
		npm_package_scripts_test_unit: string;
		npm_config_version_tag_prefix: string;
		NODE_ENV: string;
		PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS: string;
		[key: `PUBLIC_${string}`]: undefined;
		[key: `${string}`]: string | undefined;
	}
}

/**
 * Similar to [`$env/dynamic/private`](https://svelte.dev/docs/kit/$env-dynamic-private), but only includes variables that begin with [`config.kit.env.publicPrefix`](https://svelte.dev/docs/kit/configuration#env) (which defaults to `PUBLIC_`), and can therefore safely be exposed to client-side code.
 * 
 * Note that public dynamic environment variables must all be sent from the server to the client, causing larger network requests — when possible, use `$env/static/public` instead.
 * 
 * ```ts
 * import { env } from '$env/dynamic/public';
 * console.log(env.PUBLIC_DEPLOYMENT_SPECIFIC_VARIABLE);
 * ```
 */
declare module '$env/dynamic/public' {
	export const env: {
		[key: `PUBLIC_${string}`]: string | undefined;
	}
}
