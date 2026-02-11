# FAE-002: Admin User Management Page

## Overview

Create a comprehensive admin-only user management page with DaisyUI table, pagination (10/50/100 configurable), filtering by email/name/ID, approval workflow, role editing, user creation, and soft/hard delete with login blocking for deleted users.

## Plan

### Steps

1. **Add status field to user_access collection** - Create PocketBase migration in `pb/pb_migrations/` adding `status` select field to `user_access` collection (not users table) with values ("active", "deleted", "locked"), default "active", then add status validation in `app/src/routes/(auth)/auth/+page.server.ts` after approval check to fetch user_access record, check status field, and block login for non-active users clearing session with appropriate error message

2. **Create server utilities** in `app/src/lib/server/userManagement.ts` with `getAllUsers(page, perPage, filters)` using `pb.collection('user_access').getList()` with expand user relation and search filter supporting email/name/id via PocketBase filter syntax on expanded user fields, `createUser()` creating both users record and user_access record, `updateUserRole()` with self-edit check, `updateUserStatus()` updating user_access.status with self-edit check, `hardDeleteUser()` deleting both user_access and users records with self-edit check, all with audit logging via `logSecurityEvent()`

3. **Build users page route** at `app/src/routes/(app)/(protected)/users/+page.server.ts` with admin-only guard via `isUserAdmin()` redirecting non-admins, load function parsing URL params (page, perPage default 10, search, roleFilter, statusFilter), and form actions (approve, reject, changeRole, updateStatus, hardDelete, createUser) with validation preventing self-modification and returning fail/success responses

4. **Create users table UI** in `app/src/routes/(app)/(protected)/users/+page.svelte` with filter controls (search input with placeholder "Search by email, name or ID", role select, status select), perPage dropdown (10/50/100) using hybrid URL param + localStorage following `Settings.svelte` pattern, DaisyUI table with zebra striping showing email/name/role badge/status badge/approved badge/verified badge/actions dropdown, and drawer triggers opening `UserForm` or `UserPermissions` fragments

5. **Create pagination component** at `app/src/components/Pagination.svelte` receiving `currentPage`, `totalPages`, `perPage` props, using DaisyUI join component with prev/next buttons, displaying page numbers with ellipsis pattern (1 ... 5 6 7 ... 20), constructing URLs preserving all searchParams, and proper disabled states

6. **Create user form fragment** at `app/src/fragments/UserForm.svelte` for creating new users with form fields (email text input, name text input, password password input, role select user/admin), Zod schema validation matching server-side, progressive enhancement form submission, toast notifications from `$components/toast`, and drawer close on success

7. **Create permissions fragment** at `app/src/fragments/UserPermissions.svelte` for editing users with current user ID prop, sections for role management (current role badge, grant/revoke admin buttons disabled if editing self), approval section (approve/reject buttons with reason input for rejection), status section (select dropdown for active/deleted/locked disabled if editing self), hard delete button opening modal with typed confirmation input requiring "DELETE" text match, and warning badges for self-edit restrictions

8. **Update navigation** in `app/src/routes/(app)/(protected)/+layout.svelte` adding "Users" link to `SideMenu` component after "Approvals" link, conditionally rendered only for admin role users checking `data.user.role === 'admin'` or via `isUserAdmin()`

## Implementation Notes

### Status Field Location

**IMPORTANT**: Add `status` field to `user_access` collection (extending users), NOT to built-in `users` table. This follows PocketBase best practice of never modifying default tables.

### Search Filter Syntax

Use PocketBase filter for multi-field search with case-insensitive partial matching on expanded user relation:

```javascript
const searchFilter = search
  ? `(user.email~"${search}" || user.name~"${search}" || user~"${search}")`
  : "";
```

### Self-Edit Prevention

Compare target user ID with authenticated user in all mutation actions:

```typescript
const currentUserId = locals.pb.authStore.record?.id;
if (targetUserId === currentUserId) {
  return fail(403, { error: "Cannot modify your own account" });
}
```

### Hard Delete Modal

- Use DaisyUI modal with text input
- Enable delete button only when input value exactly matches "DELETE"
- Close modal on cancel or success
- Show warning about permanent deletion
- Delete both `user_access` record AND `users` record

### Status-Based Login Blocking

In `app/src/routes/(auth)/auth/+page.server.ts` after the approval check (around line 267), add:

```typescript
// Check user account status
const userAccess = await pb
  .collection("user_access")
  .getFirstListItem(`user="${user.id}"`, { fields: "status" });

if (userAccess.status !== "active") {
  pb.authStore.clear();
  return fail(403, {
    error: `Account is ${userAccess.status}. Please contact support.`,
  });
}
```

### perPage Persistence

- On mount check `!$page.url.searchParams.has('perPage')` then load from `localStorage.getItem('usersPerPage')`
- On change save to localStorage and update URL via `goto()`
- Preserve all other search params when changing perPage

```typescript
function updatePerPage(newValue: number) {
  perPage = newValue;
  localStorage.setItem("usersPerPage", newValue.toString());

  const url = new URL($page.url);
  url.searchParams.set("perPage", newValue.toString());
  url.searchParams.set("page", "1"); // Reset to first page
  goto(url.toString(), { keepFocus: true, noScroll: true });
}
```

### PocketBase Migration Pattern

Create new migration file with timestamp prefix in `pb/pb_migrations/`:

```javascript
/// <reference path="../pb_data/types.d.ts" />
migrate(
  (app) => {
    const collection = app.findCollectionByNameOrId("pbc_2479493917"); // user_access

    // Add status field
    collection.fields.addAt(
      7,
      new Field({
        hidden: false,
        id: "select_status",
        maxSelect: 1,
        name: "status",
        presentable: false,
        required: true,
        system: false,
        type: "select",
        values: ["active", "deleted", "locked"],
      }),
    );

    // Update existing records to have 'active' status
    const records = app.findRecordsByFilter("user_access", "status=''");
    records.forEach((record) => {
      record.set("status", "active");
      app.save(record);
    });

    return app.save(collection);
  },
  (app) => {
    // Rollback - remove status field
    const collection = app.findCollectionByNameOrId("pbc_2479493917");
    collection.fields.removeById("select_status");
    return app.save(collection);
  },
);
```

### Create User Flow

When creating a new user, you must create TWO records:

1. **users** record (PocketBase auth collection):

   ```typescript
   const user = await pb.collection("users").create({
     email,
     password,
     passwordConfirm: password,
     name,
     verified: true, // Auto-verify admin-created users
   });
   ```

2. **user_access** record (extension):
   ```typescript
   await pb.collection("user_access").create({
     user: user.id,
     role,
     approved: true, // Auto-approve admin-created users
     approvedBy: adminUserId,
     approvedAt: new Date().toISOString(),
     status: "active",
   });
   ```

### Hard Delete Flow

When hard-deleting a user, delete BOTH records in proper order:

```typescript
async function hardDeleteUser(userId: string, adminId: string) {
  // 1. Delete user_access record first (has foreign key to users)
  const userAccess = await pb
    .collection("user_access")
    .getFirstListItem(`user="${userId}"`);
  await pb.collection("user_access").delete(userAccess.id);

  // 2. Delete users record
  await pb.collection("users").delete(userId);

  // 3. Log the action
  logSecurityEvent("user_hard_deleted", adminId, { deletedUserId: userId });
}
```

## Files to Create

- `pb/pb_migrations/[timestamp]_add_user_access_status.js` - Add status field migration
- `app/src/lib/server/userManagement.ts` - User management utilities
- `app/src/routes/(app)/(protected)/users/+page.server.ts` - Server logic
- `app/src/routes/(app)/(protected)/users/+page.svelte` - UI with table
- `app/src/components/Pagination.svelte` - Reusable pagination
- `app/src/fragments/UserForm.svelte` - Create user form
- `app/src/fragments/UserPermissions.svelte` - Edit user permissions

## Files to Modify

- `app/src/routes/(auth)/auth/+page.server.ts` - Add status check after line 267
- `app/src/routes/(app)/(protected)/+layout.svelte` - Add Users navigation link
- `pb/pb_data/types.d.ts` - Auto-updated after migration

## Standards to Follow

- **Svelte 5 Runes**: Use `$state()`, `$derived()`, `$props()`
- **DaisyUI Components**: table, badge, join, modal, btn, select, input
- **Form Actions**: Progressive enhancement with `use:enhance`
- **Zod Validation**: Client + server validation
- **Audit Logging**: Use `logSecurityEvent()` for all admin actions
- **TypeScript**: Strict mode with proper type annotations
- **PocketBase**: Use `getList()` for pagination, proper filter syntax, never modify default tables
- **Error Handling**: try/catch with proper fail() responses
- **Immutability**: Follow functional patterns

## User Stories

### As an admin, I want to:

- View all users in a paginated table
- Search for users by email, name, or ID
- Filter users by role (user/admin) and status (active/deleted/locked)
- Configure how many users to show per page (10/50/100)
- Approve or reject pending user registrations
- Grant or revoke admin roles (except my own)
- Change user account status (except my own)
- Create new users manually
- Hard delete users with typed "DELETE" confirmation
- See visual badges for role, status, approval, and verification

### Security Requirements:

- All actions are admin-only (enforced server-side)
- Admins cannot modify their own account (role, status, delete)
- Deleted/locked users cannot log in
- Hard delete requires typing "DELETE" confirmation
- All actions are audit logged with IP address and admin ID
- Status field is in `user_access` (not default `users` table)

## Success Criteria

- [ ] Migration adds `status` field to `user_access` collection
- [ ] Deleted/locked users cannot log in (blocked at login)
- [ ] Admin can view all users in a DaisyUI table
- [ ] Pagination works with 10/50/100 items per page
- [ ] perPage preference persists in localStorage
- [ ] Search filters by email, name, and ID
- [ ] Filter by role and status works
- [ ] Approve/reject actions work with audit logging
- [ ] Grant/revoke admin role works (except on self)
- [ ] Change status works (except on self)
- [ ] Create new user via drawer form (creates both records)
- [ ] Hard delete requires "DELETE" confirmation (deletes both records)
- [ ] Navigation link shows only for admins
- [ ] All form validations work (client + server)
- [ ] Toast notifications show success/error messages
- [ ] Self-edit prevention works for all destructive actions
- [ ] No modifications made to default `users` table
