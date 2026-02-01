# Database schema diagram

This project uses PocketBase built-in authentication only. No custom collections or schema changes are permitted.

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

## Relationships

No additional collections or relations are used.
