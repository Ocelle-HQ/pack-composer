# Quickstart

1. `cd web-ui && npm ci && npm run build && npm test -- --watch=false`; `cd host && npm test`
2. Start the web UI and make the window 320 px wide (or zoom a 1280 px window to 400%): nothing scrolls sideways because of the bar, and scrolling down takes the bar away. Open an activation: all six tabs are on screen.
3. Make the window 1280 x 300 px, open Register and press Tab until the page moves: what has the focus is below the bar.
4. Once the browser checks of pull request 22 are in: `git apply kitty-specs/narrow-top-bar-01MB1GXC/research/browser-checks.patch`, then `cd web-ui && npm run e2e`.
