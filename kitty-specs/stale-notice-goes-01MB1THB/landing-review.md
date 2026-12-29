# Landing pass

A fresh reviewer read the whole change as a maintainer would. Their verdict was "land after folds", without a change of behaviour.

| Finding | Severity | Outcome |
|---|---|---|
| `docs/architecture.md` says that the notice stays when the activation cannot be read, which is not so after a delete at the revision of Charter's list | low | a sentence says so |
| The comment on `reloads` leaves out a view that is still loading | low | corrected |
| A second change that is refused before the answer comes leaves the notice as it is, with the same words, so a screen reader may say nothing new | note | left: the notice on screen is true, and the page says "Asking Charter…" meanwhile |
| "Could not be reached" has no "Dismiss" | older | reported, not repaired here |

They also tried a slow list of artefacts, three quick presses, the focus on "Dismiss" when the notice goes, leaving during the reading and coming back, and an activation that is gone. All went as the specification says.

## In the browser

Chromium with a stand-in for Charter and two windows on one activation, the base beside this change. "Focus" is where it is afterwards.

| Case | Base | This change |
|---|---|---|
| "Read again" at the top | the new state, and the notice that says it is old | the notice goes when the answer comes; focus on "Read again" |
| "Read it again" in the notice | the notice goes at the press | it goes when the answer comes; focus on the chosen tab |
| Either, and Charter cannot be reached | the first keeps the notice, the second does not | the notice and the focus on the button stay; both work with the next reading |
| A delete at the revision of Charter's list, then either button | the first keeps the notice | the notice goes when the list is there |
| The next change | sent with the new revision | the same |

axe, with the notice on screen, in light and dark: the notice adds the level of the heading in Charter's refusal, which is older. Not looked at: another browser, a real Charter, and a screen reader.

## Merged with the other branches

All of these merged together, with the final behaviour of this change:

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
| `claude/mission-load-more-after-change` | `5fa3dd7` |

`claude/mission-list-keeps-pages` is in the last one. The same merge, a little earlier, was also tested without this change.

| | With this change | Without it |
|---|---|---|
| web UI tests | 1559 of 1563 pass | 1525 of 1529 pass (1548 of 1552 with it, at that time) |
| host tests | 39 of 39 pass | not run: nothing in the host differs |
| browser checks | 154 pass, 7 fail, 19 are skipped | the same |

The same tests fail on both sides. The 4 web UI tests, of `claude/16-test-gaps` and `claude/explorer-fixes`, take a 400 without a code as an example of any refusal; `claude/mission-load-more-after-change` changes that on purpose and lists them. Of the 7 browser checks, 6 fail because two branches disagree about `activations/new`, and the relations on a narrow window are known with `claude/narrow-top-bar`.

No conflict was about this change itself. It stands beside lines of others in `activation.page.ts` and `activation.state.ts`; both sides are kept. `claude/unlisted-roots` splits `reloadAll()`; what follows a write calls its `reloadActivation()` then.
