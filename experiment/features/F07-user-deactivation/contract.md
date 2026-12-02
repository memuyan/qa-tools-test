# F07 API contract

Base: auth routes + expense CRUD. First signup is admin, rest are employee. Session cookies.

## New endpoints
- `DELETE /api/users/:id` — admin only.
  - 200 `{ id, active: false }` on success.
  - 400 `{ error: 'cannot_delete_self' }` when id === current admin id.
  - 403 `{ error: 'admin_only' }` for non-admin.
  - 404 `{ error: 'not_found' }` when id unknown.
- `POST /api/users/:id/reactivate` — admin only. Returns 200 `{ id, active: true }`.
- `GET /api/users` — admin only. Returns `{ users: [{ id, email, role, active }] }`.

## Changed
- `POST /api/login` for a deactivated account → 401 `{ error: 'account_disabled' }`.
- Any authenticated request for a deactivated user → 401 `{ error: 'account_disabled' }`.

Base URL: `http://localhost:3100`.
