# Landing review

Two fresh reviewers read the whole difference to `claude/no-false-replace` as a maintainer would. Both: land after small folds. No fault in the behaviour.

## Code lens

From a clean `npm ci`: build without warnings, 187 of 187 web tests, 20 of 20 host tests; with `research/pull-request-40.patch` on pull request 40, 612 of 612. The old code under the new tests fails 14. Seven changes to the new code, one at a time, each made tests fail.

| Finding | Disposition |
|---|---|
| A line in `docs/architecture.md` is wider than its neighbours | Folded |
| A 412 to a status read counts as a refused registration | Older. Charter's contract has no 412 for that read; pull request 40 has the stricter line |

## Words and record lens

| Finding | Disposition |
|---|---|
| "Nothing was registered, because …" is not the reason for a preview, which registers nothing anyway | Folded: "What Charter holds under this id had changed, and nothing was registered." |
| `meta.json` still promised that the notice says the page "now shows" what Charter holds | Folded. The first line of the event log keeps the sentence as it was said then |
| A sentence of the spec about a pack the page did not know of read like a contradiction | Folded |
| After a second failure the notice does not change, so a screen reader may say nothing of it | Older, left |

`README.md` needs no word: it does not describe this notice. The Spec Kitty setup files are unchanged.

After the folds all tests, the trial merges and the check in two windows were run again; the numbers in `research.md` are from these last runs.

## Not verified

- A running Charter: a small server stood in for it.
- A real screen reader.
- A browser other than Chromium.
