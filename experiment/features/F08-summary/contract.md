# F08 API contract

Base: auth + expense CRUD. First signup = admin, rest = employee. Session cookies.

## New
- `GET /api/summary` — auth required.
  - Query `group`: `category` (default) | `month` | `currency`. Other value → 400.
  - Query `approvedOnly`: literal `"true"` to include only expenses where `approvedBy !== null`.
  - Response `{ group, totals: [{ key, currency?, total, count }] }`.
  - Sorted by key asc then currency asc. Empty → `totals: []` with 200.

## Semantics
- Employees' totals: their own expenses only.
- Admin totals: all users.
- `total` is the sum of `amount`. `count` is the number of expenses.

Base URL: `http://localhost:3100`.
