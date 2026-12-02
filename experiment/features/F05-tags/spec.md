# F05 — Expense tags

## AC1. POST /api/expenses accepts optional `tags` array.
- When missing/omitted: stored as empty array `[]`.
- Each tag is a string in `[a-z0-9-]`, 1–20 chars.
- Max 5 tags.
- Tags are normalized: lowercased, trimmed, deduplicated (preserve first occurrence order).
- Empty strings and whitespace-only strings are DROPPED (silently, not an error) before counting toward the 5-tag limit.

## AC2. Validation errors.
- `tags` not an array → 400 `{ error: 'invalid_tags' }`.
- Non-string element → 400 `{ error: 'invalid_tag_type' }`.
- Element contains characters outside `[a-z0-9-]` after trim+lowercase → 400 `{ error: 'invalid_tag_chars' }`.
- Element length > 20 after trim → 400 `{ error: 'tag_too_long' }`.
- More than 5 non-empty tags → 400 `{ error: 'too_many_tags' }`.

## AC3. GET endpoints echo tags.
- `GET /api/expenses`, `/api/expenses/:id` include `tags: string[]` (always present, possibly empty).

## AC4. PATCH /api/expenses/:id
- Owner or admin can update `tags`.
- Same normalization and validation.
- Passing `tags: []` clears tags.
