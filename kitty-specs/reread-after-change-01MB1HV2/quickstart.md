# Quickstart: A change during a re-read is read again

From `web-ui/`, after `npm ci`:

```bash
npm test -- --watch=false
npm run build
```

From `host/`:

```bash
npm test
```

To see the tests fail first, keep the spec files and restore from `main`: `charter-view.ts` (#51), `charter-view-frame.ts` (#53, #55), `activation.state.ts` (#54, #60).
