# Requirements: PocketBase Backend (FAE001)

## Summary

Implement PocketBase as the backend for data storage and authentication in the SvelteKit app. The integration must follow project rules: use the latest PocketBase version, do not use hooks, do not add or modify collections, and call PocketBase only from `+page.server.ts` or remote functions invoked by server routes. Keep British English in documentation and comments.

## Scope

### In scope

- Add PocketBase runtime assets under the required directory layout.
- Integrate PocketBase JS SDK usage in server routes for authentication and data access.
- Provide minimal UI routes for sign-in and sign-up, plus a protected example that reads the authenticated user record.
- Document the default schema in a database diagram.
- Add tests for validation utilities and core auth flows.

### Out of scope

- Any custom collections or modification of default collections.
- Any PocketBase hooks or background jobs.
- Any custom data layer, repositories, or service wrappers around PocketBase.

## Current codebase references

- SvelteKit adapter is node-based in [svelte.config.js](svelte.config.js#L1-L6).
- Existing server hook is dedicated to localisation in [src/hooks.server.ts](src/hooks.server.ts#L1-L13). Do not add PocketBase logic here.
- Rerouting middleware is in [src/hooks.ts](src/hooks.ts#L1-L3).
- Unit tests are organised with Vitest in [src/demo.spec.ts](src/demo.spec.ts#L1-L9) and a Svelte component test in [src/routes/page.svelte.spec.ts](src/routes/page.svelte.spec.ts#L1-L13).
- E2E tests are in [e2e/demo.test.ts](e2e/demo.test.ts#L1-L6).
- Scripts for checks and tests are defined in [package.json](package.json#L1-L44).

## External documentation

- PocketBase main docs: https://pocketbase.io/docs/
- JS SDK usage: https://pocketbase.io/docs/js-sdk/
- Auth store persistence (cookies): https://pocketbase.io/docs/js-sdk/#auth-store-persistence
- Records service: https://pocketbase.io/docs/js-sdk/#records-service
- Authentication overview: https://pocketbase.io/docs/authentication/
- CLI and running PocketBase: https://pocketbase.io/docs/cli/
- Download latest PocketBase binary: https://pocketbase.io/docs/faq/#where-can-i-download-the-latest-pocketbase

## Constraints and rules

- Use the latest PocketBase binary and keep it updated.
- Do not use PocketBase hooks.
- Do not create or modify collections, including adding fields to default collections.
- Do not build a PocketBase abstraction layer; use the JS SDK directly in server routes.
- All PocketBase access must be in `+page.server.ts` or server-only remote functions invoked by those routes.
- Use Zod for input validation and provide error handling with `try/catch`.
- Avoid `console.log` in production code.
- Maintain immutability (do not mutate objects or arrays in place).
- Ensure responsive design, dark mode compatibility, and WCAG 2.1 AA compliance for any UI changes.

## Data model

No additional collections are allowed. Use only the default authentication collection and built-in fields. Do not alter the schema. The database diagram should reflect the default auth collection only.

## Implementation blueprint

### 1 Add PocketBase runtime assets

Create the following folder structure:

- pb/
  - pb_data/
  - pb_migrations/
  - pocketbase (latest binary)

Update .gitignore to avoid committing `pb/pb_data/` and any local runtime files.

Create a database diagram at [docs/diagrams/database.md](docs/diagrams/database.md) showing the default auth collection only.

### 2 Environment configuration

Define a private environment variable for the base URL, for example `POCKETBASE_URL`, and ensure it is referenced only server-side. Add an example entry in .env.example if the project uses one. Do not commit real secrets.

### 3 Authentication flow

Implement the following server-only flows in `+page.server.ts` routes:

- Sign up (email and password)
- Sign in (email and password)
- Sign out (clear auth cookie)

Use `PocketBase` JS SDK with per-request instances to avoid cross-request state leaks. Load auth state from cookies in each server call and export updated cookies on responses. Use the SDK methods directly (no wrapper).

Pseudocode (illustrative):

```
load(event):
  pb = new PocketBase(POCKETBASE_URL)
  pb.authStore.loadFromCookie(event.request.headers.get('cookie') ?? '')
  if pb.authStore.isValid:
    return user record
  return null

action signIn(event):
  data = validate form with Zod
  pb = new PocketBase(POCKETBASE_URL)
  try:
    await pb.collection('users').authWithPassword(data.email, data.password)
    set cookie from pb.authStore.exportToCookie()
    return success
  catch err:
    return error

action signOut(event):
  pb = new PocketBase(POCKETBASE_URL)
  pb.authStore.clear()
  set cookie from pb.authStore.exportToCookie()
```

### 4 Data access example

Use the authenticated user record as the data example. In a protected route, load the current user via `pb.authStore.model`. Do not create or query other collections.

### 5 UI routes

Add minimal pages for sign-in and sign-up, using `use:enhance` for progressive enhancement. Provide validation errors and accessible form labelling. Ensure components follow Svelte 5 runes in `<script lang="ts">` and Tailwind conventions.

### 6 Validation and error handling

- Use Zod schemas for all form input validation.
- Wrap PocketBase calls in `try/catch` and map errors to user-friendly messages.
- Handle invalid sessions by clearing cookies and returning null user data.
- Avoid leaking technical error details to users.

### 7 Testing approach

- Add unit tests for validation schemas and any pure helper functions.
- Add integration tests for server actions that exercise sign-in and sign-out flows, using mocked PocketBase SDK where needed.
- Add or update E2E tests for sign-in and sign-out.

## Integration points

- Avoid adding logic to [src/hooks.server.ts](src/hooks.server.ts#L1-L13); PocketBase must not be used in hooks.
- SvelteKit server routes (`+page.server.ts`) should host all PocketBase calls, aligned with existing SvelteKit structure.

## Gotchas and pitfalls

- `PocketBase` `authStore` is stateful; always create a new instance per request to avoid leaking auth state across users.
- Remember to call `loadFromCookie` before checking `authStore.isValid`.
- Always export cookies after sign-in and sign-out using `exportToCookie`, otherwise sessions will not persist.
- Do not mutate `event` or request objects beyond what SvelteKit allows; use returned `set-cookie` headers.
- Do not add new collections or fields; only use the default auth collection.

## Ordered implementation tasks

1. Add pb runtime directories and the PocketBase binary under pb/.
2. Update .gitignore to ignore `pb/pb_data/` and other runtime artefacts.
3. Add environment variable documentation and `.env.example` (if missing).
4. Create the database diagram at [docs/diagrams/database.md](docs/diagrams/database.md).
5. Install the `pocketbase` JS SDK dependency.
6. Create auth routes with `+page.svelte` and `+page.server.ts` for sign-in and sign-up.
7. Create a protected route that loads the authenticated user and displays basic account data.
8. Add Zod validation schemas and tests.
9. Add integration and E2E tests for authentication flows.
10. Update documentation as needed, keeping British English.

## Validation gates

- `npm run lint`
- `npm run check`
- `npm run test:unit -- --run`
- `npm run test:e2e`

## Quality checklist

- [ ] All necessary context for autonomous implementation
- [ ] Validation gates are executable
- [ ] References to existing patterns and conventions
- [ ] Clear, ordered implementation path
- [ ] Comprehensive error handling
- [ ] Main flow and alternate scenarios covered
- [ ] Specific code examples and file references

## Quality score

9/10. The plan is detailed and references project conventions, but the lack of existing PocketBase usage means some integration details (especially test mocks) may need refinement during implementation.
