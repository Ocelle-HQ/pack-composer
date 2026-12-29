# Landing pass

Two fresh reviewers read the whole change, one the code as a maintainer would, one what a person sees and the record. Both: "land after folds", with nothing above low in the product. The first also played 12 500 random orders of presses, answers, re-reads, filters, other packs, replacements, outages, refused places and missing fingerprints: no rows were mixed, no list was of the wrong pack, and none could not be completed. With the comparison of the revisions taken out, the same runs report mixed rows at once.

| Finding | Severity | Outcome |
|---|---|---|
| The facts cannot be read when the page opens and are read later, still with the fingerprint of the first page. Another pack changes then: the page says that this pack may have changed, although it holds the proof that it did not | low | the revision is looked for once more in the facts read since, and kept, at no further request; two tests, red before |
| The matrices of acceptance and of issues are still templates | medium, record only | filled |
| The spec does not name the case that is accepted: the pack is replaced, and put back between a page and the question that follows it. Rows are mixed then | low | named in the edge cases, SC-001 and the plan |
| `docs/architecture.md` does not say that the pack can be read once more when the list begins | nit | one sentence more |
| A comment in `paged-list.ts` says that a place from before a change is refused, which is not so for a pack | nit | corrected |
| After a refused place and a replacement, a new start reads the pack twice | nit | kept: NFR-002 allows it, and it does not repeat |
| A page that is under way when the person leaves can still be followed by one read of the pack | nit | kept: harmless |
| The sentence stands in the part that every list uses, though only the list of a pack can show it | nit | kept: the other lists have no check |

The review of the work package before that approved it with four low findings. Two were folded into the spec and the tests, one was repaired by the branch below this one, and one, old facts above new rows, belongs to #82.

The reviewer of the code looked at the repair and found it incomplete: the revision was forgotten after one press. That is repaired too, as the reviewer proposed and had tried. The full tests, the browser check of the sentence and the merges below were done on the final code; the comparison in the browser was done before these two repairs.

## In the browser

Chromium, the real host and a stand-in for Charter with 175 artefacts; the branch below this one beside this change.

| Case | Without this change | With it |
|---|---|---|
| Nothing changed | one request for each press | the same requests, rows, focus and announcements |
| The pack is replaced, "Load more" | 50 old and 50 new rows, without a word | no row more, the sentence, "Read the list again" |
| That button | | 100 rows of the new revision, then new facts, presets and document; "Load more" goes on |
| Another pack changed | goes on | goes on without a word, with one request more at the first press |
| No fingerprint comes with the answers | mixed after a replacement | goes on when this pack is the same, and stops when it was replaced |
| Charter is down at the press | the reason, "Try again" | the same |
| Charter is down at the question about the pack | | no row, the reason, the same place again |
| Charter is down at "Read the list again" | | "Try again", then the new rows and the new facts |
| 320 pixels wide | the page is wider than the window | the same; the sentence wraps |

The focus was never on the body after a press, and there was no uncaught error. The sentence is announced once. axe reports the same on both, all of it older: the name of a link in both themes and, in light, the contrast of two texts.

Not looked at: a real Charter, another browser, and a screen reader.

## Merged with the other branches

In a separate worktree, all of these together:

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
| `claude/late-answers` | `e34cf54` |
| `claude/mission-late-answers` | `9e790db` |
| `claude/mission-focus-while-changing` | `d394580` |

| Checks | Without this change | With it |
|---|---|---|
| Web UI tests | 1525 of 1529 pass | 1580 of 1580 pass |
| Host tests | 39 of 39 pass | 39 of 39 pass |
| Browser checks | 154 pass, 7 fail | the same, the same 7 |

The column "Without this change" is of slightly older heads of the branch below this one and of `claude/mission-focus-while-changing`. The 4 web UI tests that fail there take a 400 without a code as their example of any refusal. The branch below holds the corrections for them, which were applied for the second column. The 7 browser checks are known: six over `activations/new`, where two of the branches disagree, and the relations on a narrow window with `claude/narrow-top-bar`.

This change adds two small conflicts, and both sides are kept: `data-access/result.ts` with `claude/8-parent-packs`, and `state/paged-list.ts` with `claude/explorer-fixes`.
