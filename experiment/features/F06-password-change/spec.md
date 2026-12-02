# F06 — Password change

## AC1. POST /api/password-change
- Requires authenticated session.
- Body: `{ currentPassword, newPassword }`.
- `currentPassword` must bcrypt-match the stored hash. Mismatch → 401 `{ error: 'wrong_password' }`.
- `newPassword` must be ≥ 8 chars. Shorter → 400 `{ error: 'weak_password' }`.
- `newPassword` must differ from `currentPassword`. Equal → 400 `{ error: 'password_unchanged' }`.
- On success: hash & store new password. Response 200 `{ ok: true }`.

## AC2. Timing-safe wrong_password response.
- The endpoint responds to a wrong password with the same 401 whether the user exists in session or not.

## AC3. Session invalidation on success.
- After a successful password change, the current session is destroyed. The next request without re-login must get 401.
- Explicitly: `GET /api/me` immediately after password-change returns 401 `not_authenticated`.

## AC4. Old password no longer works.
- After a successful change, login with the old password returns 401 `invalid_creds`.
- Login with the new password returns 200.
