# Quickstart

1. `cd web-ui && npm ci && npm run build && npm test -- --watch=false && npm run test:a11y`; `cd host && npm test`
2. By hand: `npm start -- --configuration fixture`, open `/activations/my-project` in a window of 320 x 500, set `document.documentElement.style.fontSize = '200%'` and press Delete. The title is on screen. Scroll to both buttons with the wheel and with the arrow keys, then with Tab.
