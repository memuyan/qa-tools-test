# F05 API contract

Base: auth + expense CRUD. Session cookies.

## Changed
- `POST /api/expenses` body may include `tags: string[]`.
- `GET /api/expenses`, `/api/expenses/:id` responses include `tags: string[]` (always present, possibly empty).
- `PATCH /api/expenses/:id` — owner or admin; body may contain `tags`. Returns updated expense.

## Normalization
Inside the server: trim → lowercase → dedupe (keep first). Empty/whitespace-only strings dropped before tag count.

## Errors
- 400 `{ error: 'invalid_tags' }` — not an array.
- 400 `{ error: 'invalid_tag_type' }` — non-string element.
- 400 `{ error: 'invalid_tag_chars' }` — outside `[a-z0-9-]`.
- 400 `{ error: 'tag_too_long' }` — > 20 chars after trim.
- 400 `{ error: 'too_many_tags' }` — > 5 non-empty tags.
- 403 `{ error: 'forbidden' }` — PATCH by non-owner, non-admin.
- 404 `{ error: 'not_found' }` — PATCH missing id.

Base URL: `http://localhost:3100`.
