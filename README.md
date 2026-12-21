# Kristin's arcade games

Web games for the Williams Arcade. No build step: every game is plain files that run in the browser.

## How it is set up
- Each game has its own folder with its own `index.html` and all its own files.
- Relative paths only. Nothing loads from other websites.
- `arcade.json` lists every game: title, folder, one-sentence description and cover picture.
- Each game has a `cover.png` (800x450).

## Every game
- Fills the browser window.
- Arrow keys move, Space is the action, Enter starts, Escape pauses.
- Calls `window.focus()` on load and after any click.
- Escape on the title screen runs `window.parent.postMessage({ type: 'williams-arcade:exit' }, '*')`.
