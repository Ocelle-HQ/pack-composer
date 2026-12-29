# Quickstart: An activation says why its facts are missing

From `web-ui/`, after `npm ci`:

```bash
npm test -- --watch=false
npm run build
```

From `host/`:

```bash
npm test
```

To see the tests fail first, restore the product files from the commit before the fix and keep the new spec file.

By hand: open an activation, choose a state in the filter, block requests to `/activations/{id}/artifacts` without a query in the browser's tools, and press "Read again".
