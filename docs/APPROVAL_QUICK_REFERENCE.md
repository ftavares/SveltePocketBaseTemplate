# Admin Approval System - Quick Reference

## User Registration Flow

```
1. User fills signup form (/auth)
   ↓
2. Account created with:
   - approved: false
   - emailVerified: false
   - role: "user"
   ↓
3. Verification email sent
   ↓
4. User redirected to /pending-approval
   - Shows "Email verification pending"
   ↓
5. User clicks email verification link
   ↓
6. emailVerified set to true
   ↓
7. /pending-approval updates to show
   - "Pending admin approval" message
   - "This typically takes 24-48 hours"
```

## Admin Approval Flow

```
1. Admin logs in and goes to /admin/approvals
   - Only users with role="admin" can access
   ↓
2. Sees list of users with:
   - emailVerified: true
   - approved: false
   ↓
3. For each user, admin can:
   - APPROVE → approved=true, approvedAt=now
   - REJECT → Shows modal to enter rejection reason
   ↓
4. Approval logged with:
   - event type: USER_APPROVED or USER_REJECTED
   - admin ID
   - IP address
   - timestamp
   ↓
5. User receives notification (when email integrated)
```

## Login After Approval

```
User tries to login:

1. Email/password validation
   ↓
2. Check account lockout
   ↓
3. Check rate limit
   ↓
4. Authenticate with PocketBase
   ↓
5. Check emailVerified === true
   - If false: Block login, clear auth
   ↓
6. Check approved === true
   - If false: Block login, clear auth
   ↓
7. If both true: Grant login, set session cookie
   - Redirect to /account
```

## Key Endpoints

### User Routes

- `GET/POST /auth` - Sign up/Sign in with approval checks
- `GET/POST /pending-approval` - Status page, shows approval state
- `GET /account` - Dashboard (only for approved users)

### Admin Routes

- `GET /admin/approvals` - List pending approvals (admin only)
- `POST /admin/approvals?/approve` - Approve user (admin only)
- `POST /admin/approvals?/reject` - Reject user (admin only)

## PocketBase Fields

Create a `user_access` collection:

| Field             | Type     | Default  | Purpose             |
| ----------------- | -------- | -------- | ------------------- |
| `user`            | Relation | —        | Link to `users`     |
| `approved`        | Boolean  | `false`  | Admin approval flag |
| `approvedAt`      | DateTime | `null`   | When approved       |
| `approvedBy`      | Relation | `null`   | Admin user          |
| `rejectionReason` | String   | `null`   | Why rejected        |
| `role`            | String   | `"user"` | "user" or "admin"   |

`emailVerified` remains on the default `users` collection.

## Error Messages Users See

### During Signup/Login

- ❌ "Too many signup attempts" - Signup rate limited (5 per 15 min)
- ❌ "Too many login attempts" - Login rate limited (5 per 15 min)
- ❌ "Account is temporarily locked" - Failed attempts (5 locks for 30 min)
- ❌ "Please verify your email before signing in" - Email not verified
- ❌ "Your account is pending admin approval" - Not yet approved

### On Pending Page

- 🔄 "Verify Your Email" - Waiting for user to click verification link
- ⏳ "Pending Admin Approval" - Email verified, waiting for admin
- ✅ "Account Approved!" - Ready to use app
- ❌ "Application Not Approved" - Rejected with reason shown

## Admin Actions

### To Approve a User

1. Go to `/admin/approvals`
2. Find user in list
3. Click "Approve" button
4. User's account is immediately approved
5. User can now login
6. Event logged in audit trail

### To Reject a User

1. Go to `/admin/approvals`
2. Find user in list
3. Click "Reject" button
4. Enter rejection reason (e.g., "Domain not approved")
5. Click "Reject User"
6. User sees rejection reason on `/pending-approval`
7. User can contact support
8. Event logged in audit trail

## Audit Trail

All approval actions logged with:

- Timestamp
- Event type (USER_APPROVED or USER_REJECTED)
- User ID
- Admin ID (who approved/rejected)
- IP address (of admin)
- Metadata (approval time, rejection reason, etc.)

Access via: `auditLog` in `auditLog.ts`

## Customization Examples

### Auto-approve specific domains

```typescript
// In signup action
const email = formData.get("email");
const approved = email.endsWith("@company.com") ? true : false;

const user = await pb.collection("users").create({
  email,
  password,
  passwordConfirm,
  approved, // Auto-approve company emails
  emailVerified: false,
  role: "user",
});
```

### Bulk approve users

```typescript
// In admin panel or backend script
const userIds = [...]; // IDs to approve

for (const userId of userIds) {
  await approveUser(userId, adminId, ipAddress);
}
```

### Custom rejection message

```typescript
// Users see this on pending page
const rejectionReasons = {
  DOMAIN: "Domain not on approved list",
  VERIFICATION: "Email verification failed",
  MANUAL: "Please try registering again",
  DUPLICATE: "Account already exists",
};

await rejectUser(userId, adminId, rejectionReasons.DOMAIN, ip);
```

## Testing Checklist

✅ User signup flow

- [ ] Can register account
- [ ] Email verification sent
- [ ] Verification email works

✅ Pending approval page

- [ ] Shows email pending (before verification)
- [ ] Shows admin approval (after verification)
- [ ] Shows approved (after admin approves)
- [ ] Shows rejection (after admin rejects)

✅ Admin approval

- [ ] Can access /admin/approvals (admin only)
- [ ] Can see pending users
- [ ] Can approve users
- [ ] Can reject users with reason

✅ Login blocking

- [ ] Blocks login if email not verified
- [ ] Blocks login if not approved
- [ ] Allows login if approved + verified
- [ ] Shows correct error messages

✅ Security

- [ ] Signup rate limiting works
- [ ] Login rate limiting works
- [ ] Account lockout works
- [ ] Audit logs created
- [ ] Admin check enforced

## Troubleshooting

**User can't see approval page**

- Check: Is user logged in? (`locals.pb?.authStore.isValid`)
- Check: Is `approved` field in users table?

**Admin can't access approval dashboard**

- Check: Is admin logged in?
- Check: Does admin user have `role: "admin"`?
- Check: Is admin checking `isUserAdmin()` returning true?

**User stuck on pending page after approval**

- Check: Was `approved` field set to true?
- Check: Was `approvedAt` and `approvedBy` set?
- Try: User logout and login again

**Audit logs not showing**

- Check: Events being logged in memory (`auditLog` array)
- Check: Array not exceeded 10K limit
- Production tip: Send logs to external service

---

**Need Help?** See [APPROVAL_SYSTEM.md](./APPROVAL_SYSTEM.md) for detailed documentation.
