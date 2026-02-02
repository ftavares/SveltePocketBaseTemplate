# System Architecture Diagram

## Overview

TestApp is a full-stack web application with a SvelteKit frontend and PocketBase backend, designed for secure user authentication and multi-language support.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Browser                          │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │              SvelteKit Application (SSR + CSR)            │ │
│  │                                                           │ │
│  │  ┌─────────────┐  ┌──────────────┐  ┌─────────────────┐ │ │
│  │  │   Routes    │  │  Components  │  │   Paraglide     │ │ │
│  │  │  +layout    │  │  (Svelte 5)  │  │      (i18n)     │ │ │
│  │  │  +page      │  │   UI/Forms   │  │   en/pt langs   │ │ │
│  │  │  +error     │  │   Fragments  │  │                 │ │ │
│  │  └─────────────┘  └──────────────┘  └─────────────────┘ │ │
│  │                                                           │ │
│  │  ┌──────────────────────────────────────────────────────┐ │ │
│  │  │           State Management & Logic                   │ │ │
│  │  │  - Svelte Runes ($state, $derived, $props)          │ │ │
│  │  │  - Form Actions (progressive enhancement)           │ │ │
│  │  │  - SvelteKit Stores                                 │ │ │
│  │  └──────────────────────────────────────────────────────┘ │ │
│  └───────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                               │
                               │ HTTPS
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                       Node.js Server                            │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │                  SvelteKit Server                         │ │
│  │                                                           │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌────────────────┐ │ │
│  │  │    Hooks     │  │ Load Functions│  │  Form Actions  │ │ │
│  │  │  - Auth      │  │  (SSR data)   │  │  - Sign Up     │ │ │
│  │  │  - i18n      │  │  - User data  │  │  - Sign In     │ │ │
│  │  │  - CSRF      │  │  - Protected  │  │  - Logout      │ │ │
│  │  └──────────────┘  └──────────────┘  └────────────────┘ │ │
│  │                                                           │ │
│  │  ┌──────────────────────────────────────────────────────┐ │ │
│  │  │            Server Libraries                          │ │ │
│  │  │  - PocketBase Client ($lib/server/pb.ts)            │ │ │
│  │  │  - Environment Validation ($lib/env.ts)             │ │ │
│  │  │  - Validation Schemas (Zod)                         │ │ │
│  │  └──────────────────────────────────────────────────────┘ │ │
│  └───────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                               │
                               │ REST API
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                      PocketBase Server                          │
│                       (Embedded Go)                             │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │                    REST API Layer                         │ │
│  │  - /api/collections/users/auth-with-password             │ │
│  │  - /api/collections/users/records                        │ │
│  │  - Authentication & Authorization                        │ │
│  └───────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │                   Database (SQLite)                       │ │
│  │                                                           │ │
│  │  ┌─────────────────────────────────────────────────────┐ │ │
│  │  │  users (auth collection)                            │ │ │
│  │  │  - id, email, verified, name, avatar               │ │ │
│  │  │  - password (hashed), tokens                        │ │ │
│  │  └─────────────────────────────────────────────────────┘ │ │
│  │                                                           │ │
│  │  pb_data/                                                 │ │
│  │  └─ data.db (SQLite database file)                       │ │
│  └───────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

## Authentication Flow

```
1. User visits /auth
   ↓
2. User submits login form
   ↓
3. SvelteKit form action receives data
   ↓
4. Validates input with Zod schema
   ↓
5. Sends credentials to PocketBase API
   ↓
6. PocketBase validates & returns JWT
   ↓
7. SvelteKit sets HTTP-only cookie
   ↓
8. Redirects to /account (protected)
   ↓
9. Protected layout checks auth in hook
   ↓
10. Loads user data from PocketBase
    ↓
11. Renders protected page
```

## Data Flow

### Server-Side Rendering (SSR)

```
Request → Hooks → Load Function → Render → Response
            ↓
      Auth Check
      i18n Setup
```

### Client-Side Navigation

```
Link Click → Load Data → Update State → Re-render
                ↓
        Progressive Enhancement
```

### Form Submission

```
Form Submit → Form Action → Validation → PocketBase → Response
                              ↓
                        Zod Schema
```

## Security Layers

1. **Environment Validation**: Validates config on startup
2. **CSRF Protection**: SvelteKit hooks validate requests
3. **Input Validation**: Zod schemas on server
4. **HTTP-only Cookies**: Auth tokens not accessible to JS
5. **PocketBase Security**: Built-in auth, password hashing
6. **Type Safety**: TypeScript throughout

## Deployment

```
┌──────────────────┐
│   Git Repository │
│   (GitHub, etc)  │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  CI/CD Pipeline  │
│  - Build         │
│  - Test          │
│  - Deploy        │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐       ┌──────────────────┐
│  Node.js Server  │◄──────┤  PocketBase      │
│  (SvelteKit)     │       │  (Separate or    │
│  Port: 3000      │       │   Same Server)   │
└──────────────────┘       │  Port: 8090      │
         ▲                 └──────────────────┘
         │
    Reverse Proxy
    (nginx/Caddy)
         │
         ▼
     Users (HTTPS)
```

## Key Technologies

- **SvelteKit**: Meta-framework for Svelte (SSR, routing, API)
- **Svelte 5**: Reactive UI framework with runes system
- **PocketBase**: Backend-as-a-Service (auth, database, files)
- **Tailwind CSS v4**: Utility-first CSS framework
- **Paraglide**: Type-safe i18n library
- **Vite**: Build tool and dev server
- **TypeScript**: Static type checking
- **Zod**: Runtime type validation

## Performance Optimizations

- Code splitting per route
- Server-side rendering for initial load
- Progressive enhancement for JS-optional functionality
- Lazy loading of components
- Optimized Tailwind CSS (PurgeCSS)
- Vite's optimized bundling
