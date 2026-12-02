# F03 API contract

Base: auth + expense CRUD.

## Changed
- `POST /api/expenses` accepts optional request header `Idempotency-Key: <string>`.
- Without header: normal behavior.
- With header: first call creates; subsequent calls with the same (userId, key) replay the first response at status 200.

## Errors
- 400 `{ error: 'invalid_idempotency_key' }` when key is empty, non-ASCII-printable, or > 200 chars.

## Fields on response (unchanged)
Returns the expense object `{ id, userId, amount, currency, category, note, date, approvedBy, createdAt }`.

Base URL: `http://localhost:3100`.
