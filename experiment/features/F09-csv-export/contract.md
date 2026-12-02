# F09 API contract

Base: auth + expense CRUD. First signup = admin, rest = employee. Session cookies.

## New
- `GET /api/expenses.csv` — admin only.
  - Query `status`: optional, `"approved"` or `"pending"`. Other → 400 `invalid_status`.
  - Response headers: `Content-Type: text/csv; charset=utf-8`, `Content-Disposition: attachment; filename="expenses.csv"`.
  - Body: header row + one row per expense.
  - Columns (in order): `id,userId,userEmail,amount,currency,category,note,date,status`.
  - `status` ∈ {`approved`, `pending`} based on `approvedBy`.

## CSV rules
- RFC 4180–style.
- Quote fields containing `,`, `"`, or newline.
- Double embedded `"` as `""`.

Base URL: `http://localhost:3100`.
