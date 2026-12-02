# TICKET-2: Todo Text Length Limit

## Priority: Medium

## Description
Todo text must be limited to prevent abuse and keep the UI clean.

## Acceptance Criteria

1. **Max length is 140 characters**: Todo text longer than 140 characters must be rejected.

2. **API enforcement**: POST /api/todos must return HTTP 400 with error "Text too long (max 140)" when `text.length > 140`.

3. **UI enforcement**: The input field in he` UI must have `maxlength="140"` attribute.

4. **Empty text rejected**: Empty or whitespace-only text must be rejected with HTTP 400 and error "Text required".

5. **Exact 140 allowed**: A todo with text of exactly 140 characters MUST be accepted.
