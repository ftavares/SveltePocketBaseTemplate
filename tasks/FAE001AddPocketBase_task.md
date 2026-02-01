# Feature: PocketBase Backend

Implement **Pocketbase** as backend to manage Data and Authtentication.

## Documentation

- Always use the latest version.
- Never use hooks.
- Use the built-in PocketBase data models and authentication system.
- Never change the default colletions. If you needs to extend them, create new collections and link them via relation fields.
- Always keep the PocketBase binary up to date with the latest version.
- Store PocketBase data files in the `pb/pb_data/` directory.
- Store PocketBase migration files in the `pb/pb_migrations/` directory.
- Follow British English conventions in all documentation and comments.

## File Structure

```filesystem
pb/
|-- pb_data/             # PocketBase data files
|-- pb_migrations/       # PocketBase migrations files
|-- pocketbase           # Latest PocketBase binary

```

## Rules

- Don't create any adicional colletions.
- Don't create any layer for PocketBasse.
- Call Pocketbase on server.ts pages or on remote function.
