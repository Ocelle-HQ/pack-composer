# Quickstart

Run from `web-ui/`:

- All tests: `npm test -- --watch=false`
- One file: `npm test -- --watch=false --include src/app/features/charter/state/paged-list.spec.ts`

From the repository root, all mutations (about 15 minutes; the script works on private copies and only reads the checkout):

`python3 kitty-specs/charter-test-gaps-01MAYYAM/mutation/mutate.py web-ui <work dir> kitty-specs/charter-test-gaps-01MAYYAM/mutation/charter.json kitty-specs/charter-test-gaps-01MAYYAM/mutation/markdown.json`

Add `--only M01,K01` for some of them. To repeat one by hand: make the edit named in the mutation record, run the spec file, see the named test fail, undo the edit, and check that `git diff --stat -- . ':!*.spec.ts'` prints nothing.
