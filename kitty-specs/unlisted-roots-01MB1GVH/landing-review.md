# Landing review: unlisted-roots

The last check before the clean branch is offered for a pull request. The clean branch stands on `claude/refused-roots` (`211542f`), which has to land first.

## Each product commit alone

| Commit | Issue | Web UI tests | Host tests | Production build |
|---|---|---|---|---|
| `6e143b8` | #46 | 102 pass | 20 pass | passes |
| `4dcb77c` | #47 | 111 pass | 20 pass | passes |
| `848a9bf` | #52 | 116 pass | 20 pass | passes |

The last one was also installed with `npm ci` in a fresh clone, tested and built there. Before them there are 87 web UI tests, 77 of them from `main`. The findings of the reviews are folded into the commit they belong to. See `red-proof.md` for the tests that failed first.

## With the open changes (NFR-003)

Merged on `main` at `8d72e3f` and tested as one tree, without and with this branch:

| Branch | Commit |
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
| `claude/8-parent-packs` | `dede24f` |
| `claude/refused-roots` | `211542f` |
| `claude/filter-choices` | `788125b` |
| `claude/narrow-top-bar` | `922ba74` |
| `claude/delete-unreadable` | `62a703e` |
| `claude/mission-reread-after-change` | `6130a84` |

- The filters, the top bar and the deletion were merged from their mission branches (`b85f29b`, `7d6a03a`, `9cfc7fc`), which hold the same product files.
- Some of these conflict with each other, mostly in the documentation. That was resolved by hand once, and the same tree was tested without and with this branch. This branch itself merges with 0 conflicts, and the production build passes on the tree with it.
- `claude/no-false-replace` conflicts with an open branch in a file this mission does not touch, and is not in that tree. This branch merges with it alone without a conflict.
- `claude/mission-reread-after-change` says "Reading Charter again…" in plain text. One test here counted elements with the role "status" and failed with it. It now counts the words, and was seen to fail when they are missing or doubled, with that branch and without it.
- `deleteListed()` of `claude/delete-unreadable` calls `reloadAll()`, which here also reads the offering. That does no harm. Whoever merges second can call `reloadActivation()` there, which leaves the offering out.

| Checked | Without | With |
|---|---|---|
| web UI tests | 1152 pass | 1181 pass |
| host tests | 39 pass | 39 pass |
| browser checks | 92 pass, 7 fail, 19 skipped | the same, and the same 7 |

Six of the 7 come from two open branches: one moves the address of the page that creates an activation, the other still checks the old one. The seventh is a check of the graph view that does not fit the top bar that wraps; its repair travels with that branch.

## With a running Charter (NFR-004)

The built page through the real host in Chromium, light and dark, with `service-v0.1.0-rc.10`. The pack `writing` was moved away after the activation was read, and the offering was read after that.

- `writing` is ticked and marked, and the count is 3 with `python` ticked too.
- Saving as the page does it: `412`; the page says that nothing was written and offers to read again. The three boxes stay as they were.
- Saving at the revision of Charter's list, to see its judgement of the document: `422 unknown_pack` at `/packs/0/packId` with the pack kept, stored with the pack taken out.
- "Read again" while the pack is away: the section shows Charter's refusal. With the pack back, the choice is still there.

## Accessibility (NFR-005)

axe reports the same on the Packs tab with and without this change, for the tab as it is and after a stale save: the contrast of the tab labels in light, the name of the connection link, and the level of the heading of a refusal. Nothing it reports is in the new parts. The name of the box is "writing not in the offering". The focus stays on a box that is unticked.

## Second opinion on the whole change

Two fresh reviewers, one for behaviour and code, one for words, record and boundaries. The first says "merge"; the second found nothing wrong in the change and some stale lines. 200 random runs of answers, ticks and saves found no pack sent that was not ticked, and no choice lost without a word.

| Finding | Outcome |
|---|---|
| A commit message said that the packs can be changed when the offering cannot be read; the boxes are hidden then | corrected in the clean branch |
| Lines of this record were stale after #52 came in and the review was folded | corrected |
| A comment and a sentence of the documentation were hard to read | reworded |
| The branch conflicted with `claude/mission-delete-unreadable`, which was made meanwhile | the edits stand elsewhere now; no conflict |
| The message that the choice started again stays until the next tick, also when the page is read again with nothing new | kept: it errs towards telling |
| The same message goes when only the order of the stored packs changes before a tick | kept: rare, and the boxes are true |

A further fresh reviewer, for the orchestrator, went over the pushed branch at `2d6041a`. The verdict: land after folds; no fault in what the product does. All 11 breaks this reviewer made were caught.

| Finding | Outcome |
|---|---|
| The test that counted elements with the role "status" fails beside `claude/mission-reread-after-change` | repaired, see above |
| When the stored packs are empty, a failed read of the offering takes the boxes away, and an unsaved choice with them | kept: Charter refuses a document without packs |
| Right after a failed read, a screen reader may not announce that the choice started again | kept: the words are on the screen |
| This record named older heads of the open branches | tested again with the newest, and corrected |
| `review-cycle-1.md` is one line of approval | it now says where the findings are |

This reviewer did not check a running Charter, a browser, axe, or each commit alone. Those checks are the ones recorded above.

## Still needed, still fitting

- `main` had not moved, and no open branch repairs these issues.
- The layers of `docs/architecture.md` are kept, and it changes in the same commits. `README.md` describes nothing that changed.
- No new dependency, no skipped or weakened test. One existing expectation changed, in `refused-root-packs.spec.ts`: the pack that had no box has one.
- Acceptance waived the check for `src/` and `tests/` at the top, because this repository has `web-ui/` and `host/`.

## Not verified

- Browsers other than Chromium, and a screen reader.
- The pages of the merged tree with a running Charter; only this branch was looked at that way.
