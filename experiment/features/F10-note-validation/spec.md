# F10 — Expense note validation

## AC1. Note length.
- `note` is a string, max 1000 chars after trimming leading/trailing whitespace.
- Over 1000 chars (after trim) → 400 `{ error: 'note_too_long' }`.
- Non-string type → 400 `{ error: 'invalid_note' }`.

## AC2. HTML stripping.
- The note is sanitized: any character `<` is stripped from stored and returned value.
- Example: note `"<script>alert(1)</script>hello"` stored as `"scriptalert(1)/scripthello"`.
- Stripping happens AFTER trim, BEFORE length check.

## AC3. Whitespace handling.
- Note is trimmed before storage.
- Leading/trailing whitespace does NOT count toward 1000.
- Input of only whitespace → stored as empty string `""` (not an error).

## AC4. PATCH /api/expenses/:id
- Owner (or admin) can PATCH `{ note: "new note" }`. Same validation.
- Missing `note` key body leaves note unchanged.
