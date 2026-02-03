# Database schema diagram

This project uses PocketBase built-in authentication plus a custom `user_access` collection
to store approval status and roles.

## Collections

### users (auth)

Default PocketBase authentication collection.

| Field                  | Type     | Notes                            |
| ---------------------- | -------- | -------------------------------- |
| id                     | string   | Primary key                      |
| email                  | string   | Unique                           |
| emailVisibility        | boolean  | Controls public email visibility |
| verified               | boolean  | Email verification status        |
| name                   | string   | Display name                     |
| avatar                 | file     | Optional user avatar             |
| created                | datetime | Record creation timestamp        |
| updated                | datetime | Record update timestamp          |
| lastResetSentAt        | datetime | Password reset timestamp         |
| lastVerificationSentAt | datetime | Verification timestamp           |

### user_access (custom)

| Field           | Type     | Notes                                |
| --------------- | -------- | ------------------------------------ |
| id              | string   | Primary key                          |
| user            | relation | Required, unique relation to `users` |
| approved        | boolean  | Default false                        |
| approvedAt      | datetime | Optional approval timestamp          |
| approvedBy      | relation | Optional relation to `users` (admin) |
| rejectionReason | string   | Optional rejection reason            |
| role            | string   | Select: user or admin                |
| created         | datetime | Record creation timestamp            |
| updated         | datetime | Record update timestamp              |

## Relationships

- user_access.user → users.id (required, unique)
- user_access.approvedBy → users.id (optional)
