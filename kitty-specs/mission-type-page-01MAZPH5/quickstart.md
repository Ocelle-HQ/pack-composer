# Quickstart: The page of a mission type

From `web-ui/`, after `npm ci`:

```bash
npm test -- --watch=false
npm run build
```

To see the tests fail first, restore the three product files from the commit before the fix, all three together, and keep the new
spec file: it carries Charter's answers itself, so it compiles with both.

With a running Charter whose activation has a mission type in force, start the host as `README.md` says and open
`/activations/<id>/mission_type/software-dev`.
