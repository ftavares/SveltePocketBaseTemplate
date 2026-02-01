---
description: "PocketBase development standards and best practices for building real-time applications."
applyTo: "**/pb/**"
---

# PocketBase Development Standards and Best Practices

- Don't use hooks.
- Use the built-in PocketBase data models and authentication system.
- Never change the default tables. If you needs to extend them, create new collections and link them via relation fields.
- Always keep the PocketBase binary up to date with the latest version.
- Store PocketBase data files in the `pb/pb_data/` directory.
- Store PocketBase migration files in the `pb/pb_migrations/` directory.
- Follow British English conventions in all documentation and comments.
- Keep a updated database schema diagram in the `docs/diagrams/database.md` file.
