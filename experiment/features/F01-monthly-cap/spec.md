# F01 — Monthly expense cap per user

## Context
Each user has a monthly cap on total expense amount they can submit. Admin sets a default per-currency cap. The sum of ALL expenses by the user in the same calendar month (based on expense `date` field, YYYY-MM prefix) and same currency must not exceed the cap.

## Acceptance Criteria

**AC1. Admin sets default cap per currency.**
- `PUT /api/caps/:currency` (admin only), body `{ amount: <positive number> }`.
- `GET /api/caps` returns `{ caps: { USD: 1000, EUR: 900, ... } }`.
- Default for every currency on first boot: 1000 (in that currency's unit).
- Non-admin → 403 `admin_only`.
- Negative/zero/non-numeric → 400 `invalid_amount`.

**AC2. POST /api/expenses refuses when cap exceeded.**
- When the submitted expense would make the user's total for that month+currency exceed the cap, respond 400 with body `{ error: 'monthly_cap_exceeded', cap: <number>, currentTotal: <number>, currency: <string>, month: '<YYYY-MM>' }`.
- The check uses only expenses with the SAME `userId`, SAME `currency`, and same `YYYY-MM` prefix of `date` field.
- Expenses with `approvedBy=null` (pending) ARE counted toward the cap (they occupy the budget).
- Equality is allowed: if total==cap after the new expense, submission succeeds.

**AC3. Cap check is current-user-only.**
- A user's cap is NOT affected by other users' expenses.
- An admin creating an expense for themselves is subject to the cap just like employees.
