# Project Review - Recommendations

**Review Date:** 1 February 2026  
**Project:** testApp (SvelteKit + PocketBase)

## Critical Issues

### 1. Missing PocketBase Server Integration Files

**Severity:** High  
**Location:** `app/src/lib/server/`

The project references `createPocketBaseInstance` and `getUserFromPB` from `$lib/server/pb` in [app/src/routes/account/+page.server.ts](app/src/routes/account/+page.server.ts#L3), but the `app/src/lib/server/` directory does not exist.

**Action Required:**

- Create `app/src/lib/server/pb.ts` with PocketBase client initialization
- Implement `createPocketBaseInstance()` function
- Implement `getUserFromPB()` function
- Ensure proper error handling and type safety

### 2. Missing Authentication Form Actions

**Severity:** High  
**Location:** `app/src/routes/auth/`

The auth page form references `?/signUp` and `?/signIn` actions but no `+page.server.ts` file exists to handle these form submissions.

**Action Required:**

- Create `app/src/routes/auth/+page.server.ts`
- Implement `signUp` form action using validation from `$lib/validation/auth.ts`
- Implement `signIn` form action
- Add proper error handling and return error messages
- Set authentication cookies on success

### 3. Missing Protected Routes Implementation

**Severity:** High  
**Location:** `app/src/routes/`

According to instructions, protected routes should be in `app/src/routes/(protected)/` but this directory structure doesn't exist. The account page at [app/src/routes/account/+page.server.ts](app/src/routes/account/+page.server.ts) redirects to `/auth` but isn't in a protected group.

**Action Required:**

- Create `app/src/routes/(protected)/` directory group
- Move `account/` route to `(protected)/account/`
- Create `app/src/routes/(protected)/+layout.server.ts` to handle auth checks globally
- Remove redundant auth check from individual pages

### 4. No Global App Styles

**Severity:** Medium  
**Location:** `app/src/`

Instructions specify that global styles should be in `app/src/app.css` but this file doesn't exist. Currently using `layout.css` which only imports Tailwind.

**Action Required:**

- Create `app/src/app.css` with global styles and Tailwind imports
- Update `+layout.svelte` to import `app.css` instead of `layout.css`
- Consider moving dark mode setup to global styles

## Project Structure Issues

### 5. Missing Directory Structure

**Severity:** Medium  
**Location:** `app/src/`

According to main instructions, the following directories should exist but are missing:

- `app/src/components/` - Reusable components
- `app/src/fragments/` - UI fragments for Drawers/Modals

**Action Required:**

- Create missing directory structure
- Organize any reusable UI elements into appropriate directories
- Consider extracting auth form components into reusable pieces

### 6. Missing Dockerfile

**Severity:** Low  
**Location:** Project root

Instructions reference a `dockerfile` for Docker configuration, but it doesn't exist.

**Action Required:**

- Create `dockerfile` for containerized deployment
- Include both PocketBase and SvelteKit setup
- Document multi-stage build process
- Add `.dockerignore` file

### 7. Missing System Architecture Diagram

**Severity:** Low  
**Location:** `docs/diagrams/`

Instructions specify both `database.md` and `system.md` diagrams should exist, but only `database.md` exists.

**Action Required:**

- Create `docs/diagrams/system.md` with system architecture diagram
- Document SvelteKit ↔ PocketBase integration
- Show authentication flow
- Include deployment architecture

## Configuration Issues

### 9. Incomplete Svelte Config

**Severity:** Low  
**Location:** [app/svelte.config.js](app/svelte.config.js)

The Svelte config only includes adapter configuration. Missing other common configurations.

**Action Required:**

- Add `preprocess` configuration if needed
- Consider adding `alias` configurations
- Add `vitePlugin` options for better optimization

## Code Quality Issues

### 10. Missing Test Coverage

**Severity:** Medium  
**Location:** `app/src/`

Instructions require 80% minimum test coverage. Currently only has:

- 1 demo unit test [app/src/demo.spec.ts](app/src/demo.spec.ts)
- 1 simple page component test [app/src/routes/page.svelte.spec.ts](app/src/routes/page.svelte.spec.ts)
- 1 E2E test [app/e2e/demo.test.ts](app/e2e/demo.test.ts)

**Action Required:**

- Add unit tests for `$lib/validation/auth.ts`
- Add integration tests for auth flow
- Add tests for PocketBase client functions
- Add component tests for auth forms
- Configure coverage reporting in vitest config
- Aim for 80% coverage minimum

### 11. No Error Boundary Components

**Severity:** Low  
**Location:** `app/src/routes/`

Missing `+error.svelte` pages for proper error handling.

**Action Required:**

- Create `app/src/routes/+error.svelte` for global error handling
- Consider route-specific error pages where appropriate
- Ensure user-friendly error messages

### 12. Missing Environment Variable Validation

**Severity:** Medium  
**Location:** `app/src/`

No validation of required environment variables on app startup.

**Action Required:**

- Create `app/src/lib/env.ts` with Zod schema for env vars
- Validate `POCKETBASE_URL` and other required variables
- Fail fast with clear error messages if config is invalid

## Accessibility & UI Issues

### 13. Password Visibility Toggle Icons

**Severity:** Low  
**Location:** [app/src/routes/auth/+page.svelte](app/src/routes/auth/+page.svelte#L53-L58)

Using generic symbols `'✕'` and `'○'` for password visibility toggle. Not semantic or accessible.

**Action Required:**

- Use proper icons (consider lucide-svelte or similar)
- Add `aria-label` for screen readers
- Ensure sufficient color contrast

### 14. No Dark Mode Toggle

**Severity:** Low  
**Location:** `app/src/`

Dark mode classes exist but no user control to toggle between themes.

**Action Required:**

- Add dark mode toggle component
- Store preference in localStorage
- Add to layout header

### 15. Missing ARIA Labels and Accessibility

**Severity:** Medium  
**Location:** [app/src/routes/auth/+page.svelte](app/src/routes/auth/+page.svelte)

Forms missing proper ARIA labels, focus management, and error announcements.

**Action Required:**

- Add `aria-describedby` for error messages
- Add `aria-invalid` for fields with errors
- Implement focus management on form submission errors
- Add `role="alert"` for error messages
- Test with screen readers

## Internationalization Issues

### 16. Hardcoded Strings

**Severity:** Medium  
**Location:** Throughout application

Auth page and other components have hardcoded English strings instead of using Paraglide for i18n.

**Action Required:**

- Move all UI strings to `messages/en.json` and `messages/pt.json`
- Update components to use `m` from Paraglide runtime
- Ensure all user-facing text is translatable
- Add Portuguese translations

### 17. Incomplete Language Switcher

**Severity:** Low  
**Location:** [app/src/routes/+layout.svelte](app/src/routes/+layout.svelte#L11-L17)

Language switcher links are hidden (`display:none`). No visible UI for language selection.

**Action Required:**

- Create visible language switcher component
- Add to header or footer
- Consider flag icons or language labels
- Maintain current language selection state

## Documentation Issues

### 18. Incomplete README

**Severity:** Low  
**Location:** [README.md](README.md)

README contains only default SvelteKit scaffold content, not project-specific information.

**Action Required:**

- Add project description and features
- Document PocketBase setup instructions
- Add development and deployment instructions
- Document environment variables
- Add testing instructions
- Include contribution guidelines

### 19. No API Documentation

**Severity:** Low  
**Location:** `docs/`

No documentation for PocketBase collections, endpoints, or authentication flow.

**Action Required:**

- Document PocketBase setup and configuration
- Document authentication flow
- Add examples of common operations
- Consider adding OpenAPI/Swagger docs if needed

## Security Issues

### 20. No CSRF Protection Visible

**Severity:** High  
**Location:** `app/src/`

Instructions require CSRF protection, but no visible implementation in hooks or forms.

**Action Required:**

- Implement CSRF token generation in `hooks.server.ts`
- Add CSRF validation for form actions
- Ensure all forms include CSRF tokens
- Consider using SvelteKit's built-in CSRF protection

### 21. No Rate Limiting

**Severity:** Medium  
**Location:** `app/src/routes/auth/`

Authentication endpoints have no visible rate limiting to prevent brute force attacks.

**Action Required:**

- Implement rate limiting for auth endpoints
- Consider using middleware or PocketBase built-in features
- Add exponential backoff for failed attempts
- Log suspicious activity

## Performance Issues

### 22. No Loading States

**Severity:** Low  
**Location:** `app/src/routes/auth/+page.svelte`

Forms don't show loading states during submission.

**Action Required:**

- Add loading states using `$page.state`
- Disable submit buttons during form submission
- Add loading spinners or skeleton screens where appropriate
- Improve perceived performance

### 23. No Image Optimization

**Severity:** Low  
**Location:** Static assets

No configuration for image optimization.

**Action Required:**

- Consider adding `@sveltejs/enhanced-img` for image optimization
- Implement lazy loading for images
- Use appropriate formats (WebP, AVIF)

## Summary

**Total Issues:** 25

- Critical: 4
- High: 3
- Medium: 7
- Low: 11

**Priority Order for Implementation:**

1. Create missing server-side PocketBase integration files
2. Implement authentication form actions
3. Set up protected routes structure
4. Add CSRF protection
5. Add environment variable validation
6. Increase test coverage to 80%
7. Implement i18n for all hardcoded strings
8. Add accessibility improvements
9. Complete documentation
10. Address remaining low-priority items

**Estimated Effort:** 3-5 days for priority items, 1-2 additional weeks for complete implementation of all recommendations.
