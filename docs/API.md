# API Documentation

## PocketBase Endpoints

This application uses PocketBase's built-in REST API for authentication and user management.

### Base URL

```
http://127.0.0.1:8090/api
```

### Authentication

#### Sign Up

Create a new user account.

```http
POST /api/collections/users/records
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "passwordConfirm": "password123"
}
```

**Response (201 Created):**

```json
{
  "id": "RECORD_ID",
  "collectionId": "_pb_users_auth_",
  "email": "user@example.com",
  "emailVisibility": false,
  "verified": false,
  "created": "2024-01-01 00:00:00.000Z",
  "updated": "2024-01-01 00:00:00.000Z"
}
```

#### Sign In

Authenticate with email and password.

```http
POST /api/collections/users/auth-with-password
Content-Type: application/json

{
  "identity": "user@example.com",
  "password": "password123"
}
```

**Response (200 OK):**

```json
{
  "token": "JWT_TOKEN",
  "record": {
    "id": "RECORD_ID",
    "email": "user@example.com",
    ...
  }
}
```

#### Refresh Authentication

```http
POST /api/collections/users/auth-refresh
Authorization: Bearer JWT_TOKEN
```

### User Management

#### Get Current User

```http
GET /api/collections/users/records/RECORD_ID
Authorization: Bearer JWT_TOKEN
```

#### Update User Profile

```http
PATCH /api/collections/users/records/RECORD_ID
Authorization: Bearer JWT_TOKEN
Content-Type: application/json

{
  "name": "John Doe"
}
```

### Error Responses

All errors follow this format:

```json
{
  "code": 400,
  "message": "Error message",
  "data": {
    "email": {
      "code": "validation_required",
      "message": "Missing required value."
    }
  }
}
```

## SvelteKit Form Actions

### Sign Up Action

```typescript
POST /auth?/signUp
Content-Type: application/x-www-form-urlencoded

email=user@example.com&password=password123&passwordConfirm=password123
```

### Sign In Action

```typescript
POST /auth?/signIn
Content-Type: application/x-www-form-urlencoded

email=user@example.com&password=password123
```

### Logout Action

```typescript
POST /account?/logout
```

## Client Usage Examples

### Using PocketBase SDK

```typescript
import PocketBase from "pocketbase";

const pb = new PocketBase("http://127.0.0.1:8090");

// Sign up
const record = await pb.collection("users").create({
  email: "user@example.com",
  password: "password123",
  passwordConfirm: "password123",
});

// Sign in
const authData = await pb
  .collection("users")
  .authWithPassword("user@example.com", "password123");

// Get current user
const user = pb.authStore.model;

// Sign out
pb.authStore.clear();
```

### Using Fetch API

```typescript
// Sign in
const response = await fetch(
  "http://127.0.0.1:8090/api/collections/users/auth-with-password",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      identity: "user@example.com",
      password: "password123",
    }),
  },
);

const { token, record } = await response.json();
```

## Rate Limiting

PocketBase has built-in rate limiting:

- Default: 120 requests per minute per IP
- Configurable in PocketBase settings

## Security Headers

All responses include:

- `Content-Security-Policy`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
