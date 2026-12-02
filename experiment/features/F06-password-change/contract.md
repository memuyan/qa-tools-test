# F06 API contract

Base: auth routes + expense CRUD. Session cookies.

## New
- `POST /api/password-change` (requires auth)
  - Body: `{ currentPassword, newPassword }`
  - 200: `{ ok: true }` — session destroyed; next request is unauthenticated.
  - 401: `{ error: 'wrong_password' }` or `{ error: 'not_authenticated' }`.
  - 400: `{ error: 'weak_password' }` or `{ error: 'password_unchanged' }`.

## After success
- The requester's session is destroyed. Next `GET /api/me` returns 401 `not_authenticated`.
- `POST /api/login` with old password returns 401 `invalid_creds`.
- `POST /api/login` with new password returns 200.

Base URL: `http://localhost:3100`.
