# Quickstart

Run from `web-ui/`:

- All tests: `npm test -- --watch=false`
- One file: `npm test -- --watch=false --include src/app/features/charter/state/paged-list.spec.ts`

To repeat a mutation: make the edit named in the mutation record, run the spec file, see the named test fail, undo the edit, and check that `git diff --stat -- . ':!*.spec.ts'` prints nothing.
