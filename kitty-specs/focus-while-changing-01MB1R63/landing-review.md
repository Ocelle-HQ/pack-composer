# Landing pass

A fresh reviewer read the whole change as a maintainer would. Their verdict was "land after folds".

| Finding | Severity | Outcome |
|---|---|---|
| The spec and a commit message said that the next Tab starts at the top of the page. In Chromium it goes on from where the button was | medium | corrected; the pull request branch has the right message |
| A row that moves loses the focus of its button when the list answers before the activation | low | repaired; a check in Chromium, as jsdom does not show it |
| "Reading again" in `docs/architecture.md` did not say that the list of an activation keeps its own focus, and scrolls | low | said there |
| The number of tests of the base, and what the plan says about the space bar | low | corrected |
| The order in `ui/index.ts`, and a class that the directive sets already | nit | corrected |

The same reviewer read these corrections: land, once five statements in this record were exact. They are corrected, and the code without the repair was run in the dark theme too.

The orchestrator's own landing review came after that, with the verdict "land after folds". It found that a mouse button that goes down while Charter is asked and up after the answer sent the opposite change. That is repaired; its findings are in `research.md` R11. A fresh reviewer read the repair: land. They tried mouse, finger, pen, the right button, dragging off and back, double clicks and releases elsewhere. One case is left, with mouse and keyboard at once on the same button; it is named in the plan.

## In the browser

What Chromium does is in `red-proof.md`. The landing review also ran, without a fault: leaving for another activation while Charter is asked and coming back, the same with a confirmed "Delete", Enter held on "Delete", a second click with the mouse, and "Dismiss" with the mouse.

Not looked at: Safari, Firefox, a screen reader, and a real Charter. In old versions of Firefox a space bar may press although its `keydown` was prevented; there, one that is held across the answer could still send the opposite change.

## Merged with the other branches

In a separate clone, with the final code. These branches, all merged together with this one:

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
| `claude/no-false-replace` | `de9a94a` |
| `claude/unlisted-roots` | `02eb68a` |
| `claude/narrow-top-bar` | `4030f36` |
| `claude/enlarged-text` | `d1b0b4c` |
| `claude/dialog-fits` | `de91d72` |
| `claude/6-drafts-open-edit-save` | `29293a9` |

All 1481 web UI tests and 39 host tests pass there. Of the 232 checks in a browser, 206 pass, 19 are skipped because they run in one theme only, and 7 fail. Six of those fail without this change too, because two of the branches disagree about `activations/new`; the seventh, the relations on a narrow window, is known with `claude/narrow-top-bar`. All checks of this mission pass there.

For the merge with `claude/unlisted-roots`: `readAfterWrite()` calls that branch's `reloadActivation()`. The other conflicts with this change are imports and neighbouring lines.
