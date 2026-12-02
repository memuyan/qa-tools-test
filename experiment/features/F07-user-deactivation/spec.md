# F07 — Admin user deactivation

## AC1. DELETE /api/users/:id (admin only)
- Non-admin → 403 `admin_only`.
- Unknown id → 404 `{ error: 'not_found' }`.
- Admin cannot delete their own account → 400 `{ error: 'cannot_delete_self' }`.
- On success: sets `user.active = false` (soft delete). Response 200 `{ id, active: false }`.

## AC2. Deactivated users cannot log in.
- `POST /api/login` with deactivated user's valid credentials returns 401 `{ error: 'account_disabled' }`.

## AC3. Deactivated users' existing sessions are invalidated.
- If a deactivated user has an active cookie from before the deactivation, the next authenticated request must get 401.
- Specifically: `GET /api/me` returns 401 `{ error: 'account_disabled' }`.

## AC4. Deactivated users remain visible to admins.
- `GET /api/users` (admin only) lists all users including deactivated, with `active` field.
- No employee endpoint `GET /api/users` exists; employees get 403 on it.

## AC5. Reactivation.
- `POST /api/users/:id/reactivate` (admin only) sets `active = true`.
- Reactivated users can log in again; new logins create new sessions as normal.
