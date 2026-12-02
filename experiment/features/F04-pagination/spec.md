# F04 — Admin expense list pagination

## AC1. GET /api/expenses supports `?page=N&per=M` query.
- Default: `page=1`, `per=20`.
- `page` must be a positive integer (1-indexed). Invalid → 400 `{ error: 'invalid_page' }`.
- `per` must be integer in [1, 100]. Invalid or out of range → 400 `{ error: 'invalid_per' }`.

## AC2. Response shape.
- Returns `{ expenses: [...], page, per, total, totalPages }`.
- `total` = count of expenses visible to the caller (same filter rules: admin sees all; employee sees own).
- `totalPages` = `Math.ceil(total / per)`, minimum 1 even when total=0.
- The `expenses` array is ordered by `id` ascending.

## AC3. Beyond last page.
- Requesting `page > totalPages` returns `expenses: []` with 200 (not 404).

## AC4. Response HTTP `Link` header.
- Response sets a `Link` header following RFC 5988 with relations `first`, `prev`, `next`, `last` (only the applicable ones; no `prev` on page 1, no `next` on last).
- Format: `</api/expenses?page=X&per=Y>; rel="first"`, comma-separated multiple rels.
