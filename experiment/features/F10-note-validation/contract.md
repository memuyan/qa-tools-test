# F10 API contract

Base: auth + expense CRUD. Session cookies.

## Changed
- `POST /api/expenses` applies note validation:
  - `note` is optional. If present, must be a string.
  - Trim leading/trailing whitespace. Strip all `<` characters. Then enforce ≤ 1000 chars.
- `GET /api/expenses` and `GET /api/expenses/:id` return the sanitized `note` string.
- `PATCH /api/expenses/:id` — owner or admin; body `{ note: ... }` optional; same validation.

## Errors
- 400 `{ error: 'invalid_note' }` — non-string.
- 400 `{ error: 'note_too_long' }` — > 1000 chars after trim+strip.

Base URL: `http://localhost:3100`.
