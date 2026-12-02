# F02 API contract

Base: auth routes (`/api/signup`, `/api/login`, `/api/logout`, `/api/me`), expense CRUD on `/api/expenses` and `/api/expenses/:id`.

## Changed/added:
- `POST /api/expenses` body may include `receiptUrl` (optional).
- `GET /api/expenses` and `/api/expenses/:id` responses include `receiptUrl` (nullable string).
- `PATCH /api/expenses/:id` — owner or admin; body may contain `receiptUrl`. Returns updated expense.

## Errors
- 400 `{ error: 'invalid_receipt_url' }` — wrong scheme, non-string, malformed.
- 400 `{ error: 'receipt_url_too_long' }` — > 500 chars.
- 403 `{ error: 'forbidden' }` — PATCH by non-owner, non-admin.
- 404 `{ error: 'not_found' }` — PATCH missing id.

Base URL: `http://localhost:3100`.
