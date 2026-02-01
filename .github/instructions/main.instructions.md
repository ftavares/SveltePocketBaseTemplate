# Github Copilot Instructions

This is a project using SvelteKit and PocketBase. Follow these instructions to maintain code quality, organization, and best practices.

## Project Overview

This project is a web application built with SvelteKit for the frontend and PocketBase as the backend. It follows modern development practices including TypeScript, Tailwind CSS, and a focus on security and performance.

## Critical Rules

### 1. Code Organization

- Many small files over few large files
- High cohesion, low coupling
- 200-400 lines typical, 800 max per file
- Organize by feature/domain, not by type

### 2. Code Style

- No emojis in code, comments, or documentation
- Immutability always - never mutate objects or arrays
- No console.log in production code
- Proper error handling with try/catch
- Input validation with Zod or similar

### 3. Testing

- TDD: Write tests first
- 80% minimum coverage
- Unit tests for utilities
- Integration tests for APIs
- E2E tests for critical flows

### 4. Security

- No hardcoded secrets
- Environment variables for sensitive data
- Validate all user inputs
- Parameterized queries only
- CSRF protection enabled

### 5. Requirement Features

- Responsive design for mobile and desktop
- Support dark mode
- Accessibility compliance (WCAG 2.1 AA)

## File Structure

```
pb/
|-- pb_data/             # PocketBase data files
|-- pb_migrations/       # PocketBase migrations files
|-- pocketbase           # Latest PocketBase binary
app/
|-- src/                 # SvelteKit source files
|   |-- routes/          # Application routes
|   |--  |-- (protected)/ # Protected routes
|   |-- lib/             # Reusable components and utilities
|   |-- components/      # Reusable components and utilities
|   |-- fragments/       # Reusable ui fragments that are loaded into Drawers or Modals
|   |-- app.css/         # Global styles
|   |-- app.d.ts/        # Application types
|   |-- hooks.ts/        # hooks for SvelteKit
|   |-- hooks.server.ts/ # hooks for SvelteKit server
|-- static/              # Static assets
|-- tests/               # Test files
|-- docs/                # Documentation files
|--  |-- diagrams/      # Architecture diagrams
|--  |--  |-- database.md     # Architecture database diagram
|--  |--  |-- system.md       # Architecture system diagram

|-- .svelte-kit/         # SvelteKit build files
|-- postcss.config.cjs   # Tailwind CSS configuration
|-- svelte.config.js     # SvelteKit configuration
|-- tsconfig.json        # TypeScript configuration
|-- vite.config.js       # Vite configuration
|-- package.json         # Project dependencies and scripts
|-- dockerfile           # Docker configuration
|-- README.md            # Project documentation
|-- .env                 # Environment variables
|-- .gitignore           # Git ignore rules
|-- .prettierrc          # Prettier configuration
|-- eslint.config.js     # ESLint configuration

```

<!-- ## Key Patterns -->

<!-- ### API Response Format

```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
```

### Error Handling

```typescript
try {
  const result = await operation();
  return { success: true, data: result };
} catch (error) {
  console.error("Operation failed:", error);
  return { success: false, error: "User-friendly message" };
}
``` -->

<!-- ## Environment Variables

```bash
# Required
DATABASE_URL=
API_KEY=

# Optional
DEBUG=false
```

## Available Commands

- `/tdd` - Test-driven development workflow
- `/plan` - Create implementation plan
- `/code-review` - Review code quality
- `/build-fix` - Fix build errors

## Git Workflow

- Conventional commits: `feat:`, `fix:`, `refactor:`, `docs:`, `test:`
- Never commit to main directly
- PRs require review
- All tests must pass before merge -->
