# F03 — Idempotency-Key on POST /api/expenses

## AC1. Header is optional.
- Without `Idempotency-Key` header, POST behaves exactly as before.

## AC2. When header present, same key = same result.
- First request with key `K` and body `B` creates expense; response stored.
- Same key `K` (any body) within the same session returns the ORIGINAL expense with status 200 (replay).
- The second response's body must equal the first byte-for-byte for the same fields (id, amount, currency, note, etc.).

## AC3. Keys are scoped per user.
- User A's key does NOT interact with User B's key.
- An admin's replay only replays their own creation.

## AC4. Key format.
- Keys must be 1–200 chars, printable ASCII. Invalid → 400 `{ error: 'invalid_idempotency_key' }`.
- Keys > 200 chars → 400 `{ error: 'invalid_idempotency_key' }`.

## AC5. Replay does NOT create a new expense.
- Count of expenses before replay == after replay.
