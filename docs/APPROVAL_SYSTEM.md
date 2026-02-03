# Admin User Approval System

## Overview

The admin user approval system ensures that new registrations are reviewed and approved by administrators before users can access the application. This adds an extra layer of security and control over who gets access.

## Flow

### 1. User Registration

- User registers with email and password
- Account is created and a `user_access` record is created with `approved: false`
- User is automatically signed in and redirected to `/pending-approval`
- Verification email is sent

### 2. Email Verification

- User clicks the verification link in their email
- Email is marked as verified (`emailVerified: true`)
- User sees the pending approval page showing they're waiting for admin review

### 3. Admin Approval/Rejection

- Admin visits `/admin/approvals` dashboard
- Sees all users with verified emails but not yet approved
- Can approve or reject each user with optional rejection reason
- User receives notification email (when integrated)

### 4. Login After Approval

- User can only login if BOTH email is verified AND account is approved
- If either condition fails, login is blocked with appropriate message
- Once approved, user is redirected to `/account`

## Database Schema

Create a `user_access` collection in PocketBase:

```typescript
// user_access record fields
{
  id: string;
  user: string; // Relation to users (required, unique)
  approved: boolean; // Set by admin (default: false)
  approvedAt: DateTime | null; // Timestamp when approved
  approvedBy: string | null; // Relation to users (admin)
  rejectionReason: string | null; // Reason if rejected
  role: "user" | "admin"; // User role (default: 'user')
  created: DateTime;
  updated: DateTime;
}
```

## API Routes & Pages

### User-Facing Routes

**`/auth` (sign up/sign in)**

- Updated to check approval status before allowing login
- Blocks login if email not verified or account not approved
- Redirects to `/pending-approval` if logged in but not approved

**`/pending-approval`**

- Shows current approval status
- Three states:
  1. Email pending verification
  2. Pending admin approval (after email verified)
  3. Approved (redirects to `/account`)
- Shows rejection reason if applicable
- Sign out option available

### Admin Routes

**`GET /admin/approvals`**

- Lists all users with verified emails but unapproved accounts
- Shows registration date and any rejection history
- Admin-only (checks `role === 'admin'` in `user_access`)

**`POST /admin/approvals?/approve`**

- Approves a user account
- Sets `approved: true`, `approvedAt: now`, `approvedBy: adminId` in `user_access`
- Clears any previous rejection reason
- Logs audit event
- Sends approval email (optional)

**`POST /admin/approvals?/reject`**

- Rejects a user account
- Sets rejection reason for user visibility
- User can reapply or contact support
- Logs audit event
- Sends rejection email (optional)

## Server Functions

### `approvalSystem.ts`

```typescript
// Check if user is fully approved
isUserApproved(userId: string): Promise<boolean>

// Get detailed approval status
getUserApprovalStatus(userId: string): Promise<ApprovalStatus>

// Get all pending approvals
getPendingApprovals(): Promise<PendingApprovalUser[]>

// Approve a user
approveUser(userId: string, adminId: string, ipAddress: string): Promise<void>

// Reject a user
rejectUser(userId: string, adminId: string, reason: string, ipAddress: string): Promise<void>

// Send approval notification
sendApprovalEmail(userId: string): Promise<void>

// Send rejection notification
sendRejectionEmail(userId: string, reason: string): Promise<void>
```

### `roleCheck.ts`

```typescript
// Check if user has admin role
isUserAdmin(userId: string): Promise<boolean>

// Grant admin role
grantAdminRole(userId: string, adminId: string, ipAddress: string): Promise<void>

// Revoke admin role
revokeAdminRole(userId: string, adminId: string): Promise<void>
```

## Usage Examples

### Creating First Admin

In your database initialization or through a one-time script:

```javascript
// In PocketBase admin panel or via API
const firstUser = await pb.collection("users").create({
  email: "admin@example.com",
  password: "securepw123",
  passwordConfirm: "securepw123",
  approved: true,
  emailVerified: true,
  role: "admin",
});
```

### Checking User Status

From a server component or action:

```typescript
import { getUserApprovalStatus } from "$lib/server/approvalSystem";

const status = await getUserApprovalStatus(userId);
console.log(status);
// {
//   approved: true,
//   approvedAt: "2024-02-01T10:30:00Z",
//   approvedBy: "admin_id_123",
//   rejectionReason: null,
//   emailVerified: true
// }
```

### Listing Pending Approvals

```typescript
import { getPendingApprovals } from "$lib/server/approvalSystem";

const pending = await getPendingApprovals();
// Returns list of users with verified emails but unapproved
```

## Audit Logging

All approval actions are logged with:

- Event type (USER_APPROVED or USER_REJECTED)
- User ID and admin ID
- IP address
- Timestamp
- Metadata (approval time, rejection reason, etc.)

View audit logs in `AuditEventType` enum in `auditLog.ts`.

## Security Considerations

✅ **Email Verification Required**: Users must verify email before admin even sees their request
✅ **Admin-Only Access**: Approval page checks `role === 'admin'` before allowing access
✅ **Audit Trail**: All approvals/rejections logged for compliance
✅ **Rate Limiting**: Signup/login rate limits still apply
✅ **Account Lockout**: Failed login attempts lock account regardless of approval status
✅ **IP Tracking**: All admin actions track IP address

## Customization

### Change Approval Requirement

To bypass approval requirement, set all users to auto-approved:

```typescript
// In signup action
approved: true; // Instead of false
```

### Change Email Verification Requirement

Remove email verification check from login:

```typescript
// Remove this block from signIn action
if (!approvalStatus.emailVerified) {
  // rejection code
}
```

### Add Auto-Approval for Domains

```typescript
// In approvalSystem.ts
if (email.endsWith("@trusted-domain.com")) {
  await approveUser(userId, "system", ipAddress);
}
```

### Add Multiple Admin Tiers

Extend `roleCheck.ts` to support roles like 'moderator', 'super_admin', etc.

## Testing

### Test Email Verification Flow

1. Register new user
2. Check email for verification link
3. Click link to verify
4. User appears in admin pending list

### Test Approval

1. Admin approves user
2. User receives approval notification
3. User can now login

### Test Rejection

1. Admin rejects with reason
2. User sees rejection message on pending page
3. Can contact support or re-register

## Next Steps

- [ ] Integrate email service for approval/rejection notifications
- [ ] Add bulk approval actions in admin panel
- [ ] Add approval deadline/expiration
- [ ] Create admin activity dashboard
- [ ] Add user appeal process
- [ ] Implement approval queues/categories
