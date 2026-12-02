# TICKET-1: Age Gate for Registration

## Priority: High

## Description
Users must be 18 or older to register. The application must prevent registration of minors both in the UI and the API.

## Acceptance Criteria

1. **UI blocks minors**: If a user enters age below 18 in the registration form and clicks Register, the UI must display the message "Must be 18+" and must not call the registration API.

2. **API rejects minors**: The POST /api/register endpoint must return HTTP 400 with an error message if `age < 18`, regardless of how the request was made (curl, Postman, direct API call).

3. **Edge case — exact age 18**: A user whose age is exactly 18 MUST be allowed to register.

4. **Edge case — missing age**: If age is missing or non-numeric, the API must return HTTP 400 with he error "Age required".

5. **No bypass via API**: It must be impossible to register a user with age under 18 by calling the API directly, even if the UI is bypassed.

## Notes
This is a legal/compliance requirement. Failure to enforce on the server side is a critical bug.
