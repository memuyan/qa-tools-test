# F01 API contract

Base app exposes `/api/signup`, `/api/login`, `/api/logout`, `/api/me`, `/api/expenses` (CRUD), `/api/expenses/:id`, `/api/expenses/:id/approve`.
First signup becomes `admin`; all others `employee`.
Sessions are cookie-based (express-session). Use Playwright's `request.newContext({ baseURL })` to isolate sessions.

## New endpoints (F01)

- `GET /api/caps` — any authenticated user. Returns `{ caps: { USD: 1000, EUR: 1000, ILS: 1000, GBP: 1000 } }` by default.
- `PUT /api/caps/:currency` — admin only. Body `{ amount: number }`. Returns `{ currency, amount }` on success. Errors: `admin_only` (403), `invalid_amount` (400) for non-positive or non-numeric.
- `POST /api/expenses` — unchanged shape, but may now return 400 with `{ error: 'monthly_cap_exceeded', cap, currentTotal, currency, month }` where `month` is a `YYYY-MM` string.

## Supported values
Currencies: USD, EUR, ILS, GBP.
Categories: food, travel, office, equipment, other.

## Base URL
`http://localhost:3100`
