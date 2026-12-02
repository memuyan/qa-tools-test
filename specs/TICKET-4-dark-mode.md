# TICKET-4: Dark Mode Toggle

## Priority: Low

## Description
Users should be able to switch the UI between light and dark modes with a toggle button.

## Acceptance Criteria

1. **Toggle button**: A button labeled "🌙 Dark Mode" / "☀️ Light Mode" appears in the top-right corner of the page.

2. **CSS variables**: Dark mode uses background `#1a1a1a` and text `#f0f0f0`. Light mode uses background `#ffffff` and text `#000000`.

3. **Persistence**: User's choice is saved in `localStorage` under key `theme`, and restored on page reload.

4. **No flash on load**: On page load, if a saved theme exists, it must be applied BEFORE the page renders (no "flash of wrong theme").

5. **Works on all sections**: Both the Register and Todos sections must respect the active theme.
