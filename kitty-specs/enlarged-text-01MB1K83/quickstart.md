# Quickstart

1. `cd web-ui && npm ci && npm run build && npm test -- --watch=false`; `cd host && npm test`
2. Start the web UI, make the window 390 px wide and set the root text size to 200% (in the browser's settings, or `document.documentElement.style.fontSize = '200%'` in its console). Open Connection, a pack, an effective artefact and New activation: nothing scrolls sideways.
3. Set the text back to 100%: every list has its two columns again.
4. Once pull request 22 and the mission narrow-top-bar are in: apply `research/browser-checks.patch` of this folder, then `cd web-ui && npm run test:a11y`.
