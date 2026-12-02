# F04 API contract

Base: auth + expense CRUD. First signup is admin, rest are employee. Session cookies.

## Changed
- `GET /api/expenses?page=N&per=M` — new query params.
- Response body: `{ expenses: [...], page, per, total, totalPages }`.
- Response header: `Link: </api/expenses?page=1&per=20>; rel="first", ...` with first/prev/next/last as applicable.

## Errors
- 400 `{ error: 'invalid_page' }` — page non-numeric, 0 or negative.
- 400 `{ error: 'invalid_per' }` — per non-numeric, 0, negative, or > 100.

## Expense object shape (unchanged)
`{ id, userId, amount, currency, category, note, date, approvedBy, createdAt }`

Base URL: `http://localhost:3100`.
