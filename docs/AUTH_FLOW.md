# Authentication Flow Documentation

## Overview

This application uses PocketBase for authentication, providing secure user registration, login, password reset, and email verification flows.

## Architecture

```
┌─────────────┐      ┌──────────────┐      ┌─────────────┐
│   Client    │      │  SvelteKit   │      │ PocketBase  │
│  (Browser)  │◄────►│    Server    │◄────►│   Backend   │
└─────────────┘      └──────────────┘      └─────────────┘
```

## User Registration Flow

1. **User submits signup form**
   - Email, password, password confirmation
   - Client-side validation with Zod schema
2. **Server-side processing**
   - Rate limiting check (5 attempts per 15 minutes per IP)
   - Input validation with Zod
   - Password requirements: min 8 chars, uppercase, lowercase, numbers
3. **Create user in PocketBase**
   - User record created with hashed password
   - User ID assigned
4. **Email verification**
   - Verification email sent with unique token
   - User can access app but should verify email
5. **Auto sign-in**
   - User automatically signed in after registration
   - Auth token stored in httpOnly cookie
6. **Redirect to account page**

### Rate Limiting

- 5 signup attempts per 15 minutes per IP
- Returns HTTP 429 if limit exceeded

### Audit Logging

- Successful signups logged with user ID, email, IP
- Failed signups logged with error type

## User Sign-In Flow

1. **User submits login form**
   - Email and password
   - Client-side validation
2. **Security checks**
   - Account lockout check (5 failed attempts = 30 min lockout)
   - Rate limiting check (5 attempts per 15 minutes per IP+email)
   - Input validation
3. **Authenticate with PocketBase**
   - Password verified against hashed password
   - Auth token generated if successful
4. **Set authentication cookie**
   - httpOnly, SameSite=lax, Secure (in production)
   - 7-day expiry
5. **Reset security counters**
   - Rate limit counter reset
   - Failed attempt counter reset
6. **Redirect to account page**

### Failed Login Handling

- Failed attempts tracked per email
- Account locked for 30 minutes after 5 failed attempts
- User shown remaining attempts when approaching lockout
- Audit log records all failed attempts

### Rate Limiting

- 5 login attempts per 15 minutes per IP+email combination
- Separate from account lockout system

## Password Reset Flow

1. **User requests password reset**
   - Enters email on forgot-password page
   - Rate limited: 3 requests per 15 minutes per IP
2. **Server generates reset token**
   - PocketBase creates unique reset token
   - Token emailed to user
   - Always returns success (prevents email enumeration)
3. **User clicks email link**
   - Redirected to reset-password page with token
   - Token validated server-side
4. **User sets new password**
   - Password requirements enforced
   - Password confirmation required
5. **Password updated**
   - Old password invalidated
   - All sessions potentially invalidated (PocketBase behavior)
6. **Redirect to sign-in**
   - Success message shown

### Security Considerations

- Reset tokens expire after a set time (PocketBase default)
- Tokens are single-use
- Email enumeration prevented (always return success)
- Rate limiting prevents abuse

## Email Verification Flow

1. **Verification email sent**
   - On signup
   - Can be resent from verify-email page
2. **User clicks verification link**
   - Token included in URL query parameter
   - verify-email page loads
3. **Client-side token submission**
   - JavaScript sends token to API endpoint
   - Loading state shown to user
4. **Server validates token**
   - PocketBase confirms verification
   - User record updated
5. **Success or error displayed**
   - Success: Redirect to sign-in
   - Error: Option to resend verification

## Session Management

### Token Lifecycle

```
User Signs In
     ↓
Token Generated (7-day expiry)
     ↓
Token Stored in httpOnly Cookie
     ↓
Every Request: Token Validated
     ↓
Token Approaching Expiry? (< 5 minutes)
     ↓
Auto-Refresh Token
     ↓
Updated Cookie Sent to Client
```

### Token Refresh

- Automatic refresh when token expires in < 5 minutes
- Happens in server middleware (hooks.server.ts)
- Transparent to user
- New cookie set with refreshed token

### Session Expiry

- Tokens expire after 7 days of inactivity
- Refresh extends session
- User redirected to login when token invalid

## Security Features

### Rate Limiting

- **Signup**: 5 per 15 min per IP
- **Sign-in**: 5 per 15 min per IP+email
- **Password Reset**: 3 per 15 min per IP
- **Email Verification**: No limit (authenticated users only for resend)

### Account Lockout

- 5 failed login attempts
- 30-minute lockout period
- Per-email basis
- Lockout warning shown at 2 attempts remaining

### Audit Trail

All authentication events logged:

- Event type (signup, signin, failed_login, etc.)
- Timestamp
- User ID (if known)
- Email
- IP address
- Success/failure status
- Additional metadata

### Security Headers

Applied to all responses:

- CSP prevents XSS attacks
- X-Frame-Options prevents clickjacking
- HSTS forces HTTPS in production
- X-Content-Type-Options prevents MIME sniffing

## Two-Factor Authentication (2FA)

### Setup Flow

1. User enables 2FA in account settings
2. Server generates TOTP secret
3. QR code displayed for authenticator app
4. User scans QR code
5. User enters verification code
6. Backup codes generated and displayed
7. 2FA enabled on account

### Login with 2FA

1. User enters email/password
2. Password validated successfully
3. 2FA prompt displayed
4. User enters 6-digit code from authenticator app
5. Code validated against stored secret
6. Session created if valid

### Backup Codes

- 10 codes generated during 2FA setup
- Single-use codes
- Hashed before storage (SHA-256)
- Can regenerate codes (invalidates old ones)

## Error Handling

### Error Types

- `validation`: Input validation failed
- `invalid_credentials`: Wrong email/password
- `duplicate_email`: Email already registered
- `network`: Network/server error
- `unknown`: Unexpected error

### User-Facing Messages

All errors sanitized to prevent information disclosure:

- "Invalid email or password" (not "Email not found")
- "Account locked" (not detailed lockout info)
- Generic messages for server errors

## Data Flow Diagram

```
┌──────────────┐
│ User Browser │
└──────┬───────┘
       │
       │ HTTPS Request
       ▼
┌──────────────────┐
│ hooks.server.ts  │  ◄── Load auth from cookie
│  (Middleware)    │  ◄── Refresh token if needed
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│  Route Handler   │  ◄── Rate limiting
│  +page.server.ts │  ◄── Account lockout check
└──────┬───────────┘  ◄── Input validation
       │
       ▼
┌──────────────────┐
│   PocketBase     │  ◄── Authentication
│   Auth API       │  ◄── User management
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│  Set Cookie      │  ◄── httpOnly, Secure, SameSite
│  Audit Log       │  ◄── Record event
│  Redirect        │
└──────────────────┘
```

## API Endpoints

### Form Actions

- `POST /auth?/signUp` - User registration
- `POST /auth?/signIn` - User login
- `POST /forgot-password` - Request password reset
- `POST /reset-password?token=xxx` - Confirm password reset
- `POST /verify-email` - Resend verification email

### API Routes

- `POST /api/verify-email?token=xxx` - Confirm email verification

## Cookie Details

```javascript
{
  name: 'pb_auth',
  value: '<serialized PocketBase auth>',
  httpOnly: true,        // JavaScript cannot access
  sameSite: 'lax',       // CSRF protection
  secure: true,          // HTTPS only (production)
  path: '/',
  maxAge: 604800         // 7 days in seconds
}
```

## Protected Routes

Routes under `(app)/(protected)/` require authentication:

- Middleware checks `locals.user`
- Redirects to `/auth` if not authenticated
- User data available in `locals.user`

---

Last Updated: 2026-02-02
