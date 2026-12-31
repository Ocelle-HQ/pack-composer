# Landing pass

Two fresh reviewers read the whole change, one the code as a maintainer would, one what a person sees and the record. Both: "land after folds". A third found the first row of the table; the first reviewer then read the repair: "land". The first also played 9000 different random orders of presses, answers, re-reads, retries, filters, changes and outages: no refused place was sent again, no rows were mixed, missing or repeated.

| Finding | Severity | Outcome |
|---|---|---|
| A new start fails because Charter cannot be reached. Another kind is chosen then, and once that list is in, the rest of the activation is read again without a press; a choice of packs that was not saved could be lost. Found by a reviewer of a branch that stands on this one | medium | the list forgets a new start with another choice and when everything is read again; five tests |
| The rule of that repair is missing in `docs/architecture.md`, a comment does not tell `retry()` from `reload()`, and its test is dense | low | written down, said, and split into its four cases |
| Two comments in `paged-list.ts` say "as many as were shown", which is no longer true once a list starts over | low | rewritten |
| Five tests of the half-way cases repeat what tests of the base hold | low | kept: no test is deleted in this mission |
| The spec of the pages replaces methods of its stand-in inside a test | nit | a switch of the stand-in instead; it fails before the fix as it did |
| `plan.md` and the purpose in `meta.json` say that the page says the list has changed; a name and a list of files in the plan are old | low | corrected |
| `spec.md` and `red-proof.md` are not exact on what a press sends when Charter refuses every place | low | corrected |
| The numbers of the red run are those of an older base | low | run again on the present base |

## In the browser

Chromium at 1280 by 900, the real host and a stand-in for Charter with 200 artefacts; the base beside this change. Light and dark behave the same.

| Case | Base | This change |
|---|---|---|
| 60 rows, the activation is changed, "Load more" | old rows, "Bad Request", "Load more" | the same rows and refusal, the sentence above it, "Read the list again" |
| The next press | the same place, the same refusal, each time | 90 rows, all new; the new revision at the top; the focus on row 61; "Load more" goes on |
| While that is read | | rows, refusal, button and focus stay |
| A pack whose place is refused | the same place again | the same as above, without a word of a change |
| Charter refuses every place | | no request without a press; the sentence is said again |
| Charter is down at that press | | "Try again", then the new rows and the new revision |
| Another refusal | the same place again, then more rows | the same |
| "Read again" at the top | works | the same |
| 320 pixels wide | the page is wider than the window | the same; the sentence wraps |

The focus was never on the body, and there was no uncaught error. axe reports the same on both, all of it older: the level of the heading in a refusal, the name of the link "Connection status", and in light the contrast of the tabs that are not chosen.

Not looked at: a real Charter, another browser, and a screen reader.

## Merged with the other branches

In a separate clone, all of these together:

| Branch | Head |
|---|---|
| `claude/18-registration-display` | `9b37023` |
| `claude/15-axe-checks` | `4053d64` |
| `claude/16-test-gaps` | `d9e075e` |
| `claude/explorer-fixes` | `f20b903` |
| `claude/markdown-fixes` | `e3292be` |
| `claude/filter-and-dot-ids` | `4b4a608` |
| `claude/17-https-allowlist` | `6d630c9` |
| `claude/mission-type-page` | `2a5e494` |
| `claude/readable-links` | `d8ed2f3` |
| `claude/5-graph-view` | `8560f95` |
| `claude/8-parent-packs` | `f7efb04` |
| `claude/refused-roots` | `211542f` |
| `claude/filter-choices` | `788125b` |
| `claude/delete-unreadable` | `62a703e` |
| `claude/6-drafts-open-edit-save` | `29293a9` |
| `claude/unlisted-roots` | `02eb68a` |
| `claude/narrow-top-bar` | `4030f36` |
| `claude/enlarged-text` | `d1b0b4c` |
| `claude/dialog-fits` | `de91d72` |
| `claude/mission-late-answers` | `9e790db` |
| `claude/mission-focus-while-changing` | `d394580` |

| Checks | Without this change | With it |
|---|---|---|
| Web UI tests | 1467 of 1471 pass | 1542 of 1542 pass |
| Host tests | 39 of 39 pass | 39 of 39 pass |
| Browser checks | 154 pass, 7 fail, 19 skipped | the same |

The 4 web UI tests that failed without this change came from an older head of `claude/mission-focus-while-changing`, and are repaired there. The 7 browser checks are known: six over `activations/new`, where two of the branches disagree, and the relations on a narrow window with `claude/narrow-top-bar`.

In one of the runs with this change, one more check failed: that wheel and arrow keys reach both ends of the confirm dialog at 320 by 300. It then passed 144 times in a row with this change and 72 times without it, and in the next whole run. The cause was not found; this change does not touch the dialog.

Three tests of pull request #23 (`claude/16-test-gaps`) and one of #29 (`claude/explorer-fixes`) take a 400 without a code as their example of any refusal. They need another example, a 500 with a code. `research/16-test-gaps.patch` and `research/explorer-fixes.patch` hold the change, and `research.md` how it was checked. The assertions stay.

Conflicts are in four files, and both sides are kept:

- `data-access/charter-port.ts` and `data-access/charter-http.adapter.ts`: `include` beside `pageSize`, from the branch below this one.
- `state/activation.state.ts`: what is read after a write is `reloadAround()` and the list; "Read again" adds the packs on offer.
- `state/paged-list.ts`: `isEmpty` of `claude/explorer-fixes` judges all rows read, in `read()` as in `loadMore()`.
