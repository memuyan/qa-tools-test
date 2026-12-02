# F09 — CSV export (admin)

## AC1. GET /api/expenses.csv
- Admin only. Non-admin → 403 `admin_only` (JSON body).
- Response `Content-Type: text/csv; charset=utf-8`.
- Response `Content-Disposition: attachment; filename="expenses.csv"`.
- Returns one header row + one row per expense.
- Columns in this exact order: `id,userId,userEmail,amount,currency,category,note,date,status`.
- `status` = `"approved"` if `approvedBy !== null`, else `"pending"`.

## AC2. CSV escaping.
- Any field containing `,` `"` or newline is wrapped in double quotes.
- Embedded `"` is doubled (`""`).
- Fields without special chars are NOT quoted.

## AC3. Filtering.
- Query `?status=approved` filters to approved only. `?status=pending` → pending only. Others → 400 `{ error: 'invalid_status' }`.
- No `status` query → all expenses.

## AC4. Order.
- Rows sorted by `id` ascending.
- Deterministic across repeated calls.
