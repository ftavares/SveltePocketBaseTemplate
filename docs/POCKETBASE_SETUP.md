# PocketBase Setup for Admin Approval System

## Required Schema Changes

The admin approval system uses a separate collection called `user_access` to avoid modifying the
default `users` collection.

### Via PocketBase Admin Panel

1. **Log into PocketBase Admin** (`http://localhost:8090/_/`)

2. **Create a new collection** → `user_access`

3. **Add the following fields:**

#### Field 1: `user`

- Field name: `user`
- Field type: Relation
- Collection: `users`
- Max select: `1`
- Required: ✓
- Unique: ✓
- Description: "Link to the PocketBase user"

#### Field 2: `approved`

- Field name: `approved`
- Field type: Boolean
- Default value: `false`
- Required: ✓
- Description: "Admin has approved this user"

#### Field 3: `approvedAt`

- Field name: `approvedAt`
- Field type: Date
- Default value: (leave empty)
- Required: ☐
- Description: "When user was approved"

#### Field 4: `approvedBy`

- Field name: `approvedBy`
- Field type: Relation
- Collection: `users`
- Max select: `1`
- Required: ☐
- Description: "Admin user who approved"

#### Field 5: `rejectionReason`

- Field name: `rejectionReason`
- Field type: Text (long text)
- Default value: (leave empty)
- Required: ☐
- Description: "Reason for rejection if applicable"

#### Field 6: `role`

- Field name: `role`
- Field type: Select
- Select options: `user`, `admin`
- Default value: `user`
- Required: ✓
- Description: "User role/permission level"

### Final Schema

Your collections should now include:

```
users (auth):
- id (system)
- email (unique)
- emailVerified (boolean) ← PocketBase standard
- password (system)
- tokenKey (system)
- created (system)
- updated (system)

user_access (custom):
- user (relation → users, required, unique)
- approved (boolean, default: false)
- approvedAt (date, optional)
- approvedBy (relation → users, optional)
- rejectionReason (text, optional)
- role (select: user|admin, default: user)
```

## Initializing Data

### Option 1: Using PocketBase Admin Panel

1. Go to Collections → users
2. Click "New record"
3. Fill in:

- email: `admin@example.com`
- password: (set a strong password)
- emailVerified: `true` (check the box)

4. Click "Save"

5. Go to Collections → user_access
6. Click "New record"
7. Fill in:

- user: select the admin user you just created
- approved: `true` (check the box)
- approvedAt: (optional)
- approvedBy: (optional)
- role: `admin` (select from dropdown)

8. Click "Save"

### Option 2: Using JavaScript/TypeScript

Create a setup script (`scripts/init-admin.ts`):

```typescript
import PocketBase from "pocketbase";

const pb = new PocketBase("http://localhost:8090");

async function createAdmin() {
  try {
    const admin = await pb.collection("users").create({
      email: "admin@example.com",
      password: "YourSecurePassword123!",
      passwordConfirm: "YourSecurePassword123!",
      emailVerified: true,
    });

    await pb.collection("user_access").create({
      user: admin.id,
      approved: true,
      approvedAt: new Date().toISOString(),
      approvedBy: admin.id,
      role: "admin",
    });

    console.log("✅ Admin user created:", admin.id);
    console.log("📧 Email:", admin.email);
    console.log("🔐 Role: admin");
  } catch (error) {
    console.error("❌ Error creating admin:", error);
  }
}

createAdmin();
```

Run with:

```bash
npx ts-node scripts/init-admin.ts
```

### Option 3: Using cURL

```bash
ADMIN_ID=$(curl -s -X POST http://localhost:8090/api/collections/users/records \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "YourSecurePassword123!",
    "passwordConfirm": "YourSecurePassword123!",
    "emailVerified": true
  }' | jq -r '.id')

curl -X POST http://localhost:8090/api/collections/user_access/records \
  -H "Content-Type: application/json" \
  -d '{
    "user": "'${ADMIN_ID}'",
    "approved": true,
    "approvedAt": "'$(date -u +%Y-%m-%dT%H:%M:%SZ)'",
    "approvedBy": "'${ADMIN_ID}'",
    "role": "admin"
  }'
```

## Verifying Setup

### Check Fields Exist

1. Go to PocketBase Admin Panel
2. Collections → users
3. Verify these fields appear in the schema:

- ✓ user (Relation → users)
- ✓ approved (Boolean)
- ✓ approvedAt (Date)
- ✓ approvedBy (Relation → users)
- ✓ rejectionReason (Text)
- ✓ role (Select: user|admin)

### Check Admin User

1. Go to Collections → users → user records
2. Find the admin user you created
3. Verify:

- ✓ email is correct
- ✓ emailVerified = true
- ✓ user_access.approved = true
- ✓ user_access.role = "admin"

## Testing the Setup

### Test User Registration

1. Navigate to `http://localhost:5173/auth`
2. Click "Need an account? Sign up"
3. Register with email and password
4. Check PocketBase admin:

- users.emailVerified: false
- user_access.approved: false
- user_access.role: user

### Test Approval System

1. Verify email (click link in terminal output or check PocketBase)
2. Go to `http://localhost:5173/pending-approval`
3. Should show "Pending Admin Approval"
4. As admin, go to `http://localhost:5173/admin/approvals`
5. Click "Approve" on the pending user
6. User's `user_access.approved` field should change to true in PocketBase
7. User should now be able to login

### Test Blocking

1. Try to login before email is verified - should be blocked
2. Try to login before admin approves - should be blocked
3. Only after both conditions are met should login succeed

## Rollback/Reset

### Clear All Users and Reset

⚠️ **Warning: This deletes all users!**

```typescript
import PocketBase from "pocketbase";

const pb = new PocketBase("http://localhost:8090");

async function resetUsers() {
  const records = await pb.collection("users").getFullList();

  for (const record of records) {
    await pb.collection("users").delete(record.id);
  }

  console.log("✅ All users deleted");
}

resetUsers();
```

### Remove Fields (Keep User Data)

If you want to remove fields but keep users:

1. PocketBase Admin → Collections → users
2. Click field to edit
3. Delete field
4. Confirm deletion

**Note:** User records will lose that data.

## Backup & Recovery

### Backup Your Data

PocketBase stores data in `pb/pb_data/data.db` (SQLite database)

```bash
# Backup the database
cp pb/pb_data/data.db pb/pb_data/data.db.backup

# Restore from backup
cp pb/pb_data/data.db.backup pb/pb_data/data.db
```

### Export Users as JSON

```typescript
import PocketBase from "pocketbase";
import fs from "fs";

const pb = new PocketBase("http://localhost:8090");

async function exportUsers() {
  const users = await pb.collection("users").getFullList();
  fs.writeFileSync("users-backup.json", JSON.stringify(users, null, 2));
  console.log("✅ Users exported to users-backup.json");
}

exportUsers();
```

## Troubleshooting

### Fields Don't Show Up After Restart

- PocketBase might cache schema
- Solution:
  1. Stop PocketBase (`Ctrl+C`)
  2. Delete `pb/pb_data/cache` folder
  3. Restart PocketBase

### "Unknown column" Error When Creating User

- Means field doesn't exist in database
- Solution:
  1. Verify field was created in Admin Panel
  2. Check field name spelling exactly matches code
  3. Try restarting PocketBase

### Admin User Can't Access Admin Panel

- Verify user has `role: "admin"` (not "admin" with extra space)
- Verify `emailVerified: true`
- Verify `approved: true`
- Check browser console for errors

### New Fields Not Appearing When Creating Users

- Wait a moment for schema to sync
- Check "Show System Fields" in admin panel
- Try logging out/in of admin panel

## Migration from Non-Approval System

If you have existing users and want to add approval system:

```typescript
import PocketBase from "pocketbase";

const pb = new PocketBase("http://localhost:8090");

async function migrateExistingUsers() {
  const records = await pb.collection("users").getFullList();

  for (const record of records) {
    await pb.collection("users").update(record.id, {
      approved: true, // Auto-approve existing users
      emailVerified: true, // Assume already verified
      role: record.role || "user", // Keep existing role or default
    });
  }

  console.log(`✅ Migrated ${records.length} users`);
}

migrateExistingUsers();
```

## Performance Notes

- PocketBase is lightweight and perfect for small deployments
- For large-scale (10K+ users): Consider PostgreSQL
- Approval system adds minimal overhead (just 3 new fields)
- Queries indexed on `approved`, `emailVerified`, and `role` for speed

## Next Steps

1. ✓ Add required fields to `users` collection
2. ✓ Create admin user account
3. Test signup → pending → approval → login flow
4. Update user-facing documentation
5. Brief admins on approval dashboard
6. Set up email notifications (optional)
7. Monitor audit logs

---

For questions, see [APPROVAL_SYSTEM.md](./APPROVAL_SYSTEM.md) documentation.
