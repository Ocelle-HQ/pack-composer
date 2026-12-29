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

To see the tests fail first, restore `charter-view.ts` from the commit before the fix and keep the spec files.
