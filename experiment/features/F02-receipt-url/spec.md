# F02 — Receipt URL on expense

## AC1. POST /api/expenses accepts optional `receiptUrl`.
- When omitted, missing, or empty string: stored as `null`.
- When present: must be a valid http(s) URL (starts with `http://` or `https://`), max 500 chars.
- Non-http(s) scheme (e.g., `javascript:`, `data:`, `ftp://`) → 400 `{ error: 'invalid_receipt_url' }`.
- Over 500 chars → 400 `{ error: 'receipt_url_too_long' }`.
- Non-string type (object, array) → 400 `{ error: 'invalid_receipt_url' }`.

## AC2. GET endpoints echo receiptUrl.
- `GET /api/expenses/:id` and the list endpoint include `receiptUrl` field (nullable).

## AC3. PATCH /api/expenses/:id updates receiptUrl.
- Owner can PATCH their own expense with body `{ receiptUrl: '...' }`.
- Same validation as POST.
- Passing `receiptUrl: null` – empty string explicitly clears it (sets to null).
- Non-owner, non-admin → 403.
