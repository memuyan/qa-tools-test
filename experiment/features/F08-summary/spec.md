# F08 — Expense summary by category or month

## AC1. GET /api/summary
- Authenticated. Returns totals summed across the caller's visible expenses.
- Employees see only their own expenses; admins see all.
- Query `?group=category` groups by category. Default when `group` missing.
- Query `?group=month` groups by `YYYY-MM` prefix of `date`.
- Query `?group=currency` groups by currency.
- Other values → 400 `{ error: 'invalid_group' }`.

## AC2. Response shape.
- `{ group: 'category'|'month'|'currency', totals: [{ key: string, total: number, count: number, currency?: string }] }`
- For `group=category` or `group=month`, totals are split per currency as well. The item shape becomes `{ key, currency, total, count }` with one entry per (key, currency) pair.
- `totals` sorted by key ascending then currency ascending.

## AC3. Approved-only filter.
- Query `?approvedOnly=true` restricts to expenses with `approvedBy !== null`.
- Default (missing param or anything other than literal `"true"`) includes all statuses.

## AC4. Empty result.
- When no expenses match, returns 200 with `totals: []` (not 404).
