# Components

This directory contains reusable Svelte components that can be used throughout the application.

## Guidelines

- Keep components small and focused on a single responsibility
- Use TypeScript for all components
- Follow Svelte 5 runes system ($state, $derived, $props)
- Ensure components are accessible (ARIA labels, keyboard navigation)
- Add tests for component logic

## Example Structure

```text
components/
├── ui/              # Basic UI components (buttons, inputs, etc.)
├── forms/           # Form-related components
├── layout/          # Layout components (header, footer, nav)
└── shared/          # Shared utility components
```
