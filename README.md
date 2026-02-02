# TestApp

A modern web application built with SvelteKit and PocketBase.

## Features

- **Authentication**: Secure user authentication with PocketBase
- **Internationalization**: Multi-language support (English & Portuguese) with Paraglide
- **Type Safety**: Full TypeScript support with strict mode
- **Modern UI**: Tailwind CSS with dark mode support
- **Testing**: Comprehensive test suite with Vitest and Playwright
- **Accessibility**: WCAG 2.1 AA compliant

## Tech Stack

- **Frontend**: SvelteKit 2.x with Svelte 5 (runes system)
- **Backend**: PocketBase (embedded)
- **Styling**: Tailwind CSS v4
- **i18n**: Paraglide JS
- **Testing**: Vitest (unit/component), Playwright (E2E)
- **Build**: Vite

## Project Structure

```
app/
├── src/
│   ├── routes/          # SvelteKit routes
│   │   ├── (protected)/ # Protected routes (require auth)
│   │   └── auth/        # Authentication pages
│   ├── lib/             # Shared libraries
│   │   ├── server/      # Server-only code
│   │   ├── validation/  # Zod schemas
│   │   └── paraglide/   # i18n (auto-generated)
│   ├── components/      # Reusable components
│   ├── fragments/       # UI fragments (modals, drawers)
│   └── app.css          # Global styles
├── messages/            # Translation files
├── static/              # Static assets
└── e2e/                 # E2E tests
pb/
├── pb_data/             # PocketBase data (gitignored)
├── pb_migrations/       # Database migrations
└── pocketbase           # PocketBase binary
```

## Getting Started

### Prerequisites

- Node.js 18+ or Bun
- PocketBase (included in `pb/` directory)

### Environment Variables

Create a `.env` file in the project root:

```env
POCKETBASE_URL=http://127.0.0.1:8090
NODE_ENV=development
```

### Installation

```bash
# Install dependencies
cd app
npm install  # or: bun install

# Start PocketBase
cd ../pb
./pocketbase serve

# In another terminal, start the dev server
cd app
npm run dev
```

The app will be available at `http://localhost:5173`
PocketBase admin UI at `http://127.0.0.1:8090/_/`

## Development

### Running Tests

```bash
# Unit and component tests
npm run test:unit

# E2E tests
npm run test:e2e

# All tests
npm test

# Watch mode
npm run test:unit -- --watch
```

### Code Quality

```bash
# Lint
npm run lint

# Format
npm run format

# Type check
npm run check
```

### Building for Production

```bash
# Build the app
npm run build

# Preview production build
npm run preview
```

## Authentication

The app uses PocketBase's built-in authentication:

- Sign up at `/auth`
- Sign in at `/auth`
- Protected routes redirect to `/auth` if not authenticated
- User session persists via HTTP-only cookies

## Internationalization

Switch languages using the language selector in the header. Supported languages:

- English (`en`)
- Portuguese (`pt`)

Add translations in `app/messages/[lang].json`

## Security Features

- HTTP-only authentication cookies
- CSRF protection via SvelteKit hooks
- Input validation with Zod
- Environment variable validation
- No hardcoded secrets

## Contributing

1. Follow the coding standards in `.github/instructions/`
2. Write tests for new features
3. Maintain 80%+ test coverage
4. Use British English in documentation

## Documentation

- [Database Schema](docs/diagrams/database.md)
- [System Architecture](docs/diagrams/system.md)
- [Implementation Plans](docs/implementation-plans/)

---

## Creating a project

If you're seeing this, you've probably already done this step. Congrats!

```sh
# create a new project
npx sv create my-app
```

To recreate this project with the same configuration:

```sh
# recreate this project
npx sv create --template minimal --types ts --add prettier eslint vitest="usages:unit,component" playwright tailwindcss="plugins:typography,forms" sveltekit-adapter="adapter:node" devtools-json paraglide="languageTags:en, pt+demo:no" --install yarn testApp
```

## Developing

Once you've created a project and installed dependencies with `npm install` (or `pnpm install` or `yarn`), start a development server:

```sh
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

## Building

To create a production version of your app:

```sh
npm run build
```

You can preview the production build with `npm run preview`.

> To deploy your app, you may need to install an [adapter](https://svelte.dev/docs/kit/adapters) for your target environment.
