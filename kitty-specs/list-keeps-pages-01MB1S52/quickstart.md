# Quickstart: A long list keeps its rows

From `web-ui/`, after `npm ci`:

```bash
npm test -- --watch=false
npm run build
```

From `host/`:

```bash
npm test
```

To see the tests fail first, restore the product files from the commit before the fix and keep the new spec files.

By hand: open an activation with more than 50 artefacts, press "Load more", and exclude an artefact far down the list. The list keeps its length, and the row says that it is excluded.
