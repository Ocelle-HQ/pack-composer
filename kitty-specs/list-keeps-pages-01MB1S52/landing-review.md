# Landing pass

A fresh reviewer read the whole change as a maintainer would. Their verdict was "land after folds".

| Finding | Severity | Outcome |
|---|---|---|
| No test noticed when another choice kept the count of pages, and the red proof read as if one did | low to medium | a test, and the breaks were all run again |
| A design note still named the rule from before the first review | low | a later note narrows it |
| `docs/architecture.md` was not exact about the size of a page | low | corrected |
| Two comments in `paged-list.ts` were not exact, one of them older | nit | corrected |

The same reviewer read these corrections: land.

They also named two things that stay as they are:

- When the button below the list reads the whole list again and the first part fails, the section shows why and the rows go, as for any list. The length is remembered: asked again, all rows come back.
- Meanwhile "Reading Charter again…" is on the page twice, above the list and below it. Screen readers hear it once.

## In the browser

Chromium with a made-up Charter that keeps its contract: a page has at most 200 items, a cursor from before a change is refused. An activation with 450 artefacts, the code without the fix beside this change.

| Case | Without | This change |
|---|---|---|
| "Load more", then "Exclude" on row 80 | 50 rows, the row is off the page | 100 rows, the row is there as "inactive" and in view |
| What is on the screen meanwhile | the old rows, then 50 | the old 100 rows, marked as being read again, then the new 100 |
| Requests for the rows after "Exclude" | 1 | 1, with `pageSize=100` |
| "Read again" after 450 rows | 50 rows | 450 rows, by 3 requests (200, 200, 50) |
| A later part cannot be read again | does not arise | 200 rows, the reason and "Load more" below them |
| That button, after a `500` | does not arise | 250 rows, by 1 request; the focus is on the first new row |
| That button, after Charter no longer takes the cursor | does not arise | the whole list again, 450 rows by 3 requests; the focus is on the first new row |
| Another state in the filter | 50 rows | 50 rows |
| "active" in the filter, 100 rows, then "Exclude" | 50 rows | 100 rows; the row is gone, as the filter asks |

After "Exclude" the focus is on the body on both sides. That is open-kitty/pack-composer#65. Merged with `claude/mission-focus-while-changing`, the focus is on the button of the changed row, "Reactivate directive D_080".

axe finds the same on both sides, in light and dark, all of it older: the contrast of the tabs that are not chosen in light colours, the level of one heading, and the name of the link "Connection status". Looked at after "Exclude", and with this change also while 200 rows are read again and after a later part failed. In the merge of all branches it finds nothing.

Not looked at: another browser, a screen reader, and a running Charter.

## Merged with the other branches

In a separate worktree, with the final code, all merged together:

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
| `claude/no-false-replace` | `de9a94a` |
| `claude/refused-roots` | `211542f` |
| `claude/filter-choices` | `788125b` |
| `claude/delete-unreadable` | `62a703e` |
| `claude/6-drafts-open-edit-save` | `29293a9` |
| `claude/unlisted-roots` | `02eb68a` |
| `claude/narrow-top-bar` | `4030f36` |
| `claude/enlarged-text` | `d1b0b4c` |
| `claude/mission-late-answers` | `9e790db` |
| `claude/mission-focus-while-changing` | `06c5f8b` |

The patch that `claude/6-drafts-open-edit-save` brings for the axe checks is applied. 1506 web UI tests and 39 host tests pass, and the production build has no warning.

Of the browser accessibility checks 98 pass, 7 fail and 19 are skipped. The same 7 fail without this change: 6 because `claude/15-axe-checks` and `claude/explorer-fixes` disagree about `activations/new`, and 1 for the relations on a narrow window, with `claude/narrow-top-bar`.

Conflicts of this change, all in one or two lines:

- `state/paged-list.ts` with `claude/explorer-fixes`: keep this change, and take over its `isEmpty`. After a re-read it looks at all rows read, not only at the last answer: `viewOf(result, (r) => isEmpty(items, r))`.
- `data-access/charter-port.ts` and `data-access/charter-http.adapter.ts` with `claude/5-graph-view`: both add the same `pageSize` beside each other. Keep it once.
- `docs/architecture.md`: keep both sides. `claude/explorer-fixes` says that each further page is read only when the person asks for it. That stays true of pages not seen yet; the ones seen are read again with the list.
