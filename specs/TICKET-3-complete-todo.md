# TICKET-3: Mark Todo as Complete

## Priority: Medium

## Description
Users can toggle a todo between done and not-done states.

## Acceptance Criteria

1. **Toggle action**: Clicking the "Done" button on a todo marks it as done. Clicking "Undo" reverts it.

2. **Visual indicator**: A completed todo displays with strikethrough (`text-decoration: line-through`) and grey color.

3. **API endpoint**: PATCH /api/todos/:id toggles the done state and returns the updated todo.

4. **Non-existent todo**: PATCH /api/todos/:id must return HTTP 404 if the id does not exist.

5. **State persistence**: The done state persists across page reloads (within the same server session — no DB required).
