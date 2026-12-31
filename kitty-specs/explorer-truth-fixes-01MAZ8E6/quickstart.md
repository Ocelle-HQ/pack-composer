# Quickstart: Explorer truth fixes

From `web-ui/`, after `npm ci`:

```bash
npm test -- --watch=false
npm run build
```

To see the tests fail first, restore the product files from the commit before the fix and keep the new spec files.
