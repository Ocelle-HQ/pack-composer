# Landing pass

Two fresh reviewers read the whole difference to the parent branch as a maintainer would, one for correctness and accessibility, one for scope, documents and the record. Both would merge. The reviewer of the work package had rejected it once before and approved the second version.

| Finding | Weight | What was done |
|---|---|---|
| When the text grew, a button with the focus ended 3 to 5 px outside the window (first review) | blocking | repaired, with a check that was red |
| A person with a mouse was scrolled to Cancel at every change of size | low | repaired, with a check that was red |
| The ring around a button was cut off at the edge of the window | low | repaired, with a check that was red |
| The plan said that no document changes; the pictures and the specification named different limits | medium | corrected; the difference in the bar was between two runs of the old code, so it was noise |
| No check pressed Delete; touch was checked in one window only | low | both added |
| The light and dark runs did not assert the theme | low | asserted |
| Why the copied code is changed for the tabs and not here | low | a sentence in the plan |
| The helpers of the checks repeat some of `accessibility.spec.ts` | low | left: a shared file would change that file, which other open branches change too |
| The switch, if a page turned it on while the dialog is open, would not be observed | low | left: nothing uses the switch |

## Together with the open work

All open branches were merged into one tree with this one. This change itself had no conflict in the code; its line in `docs/architecture.md` meets the one of `claude/5-graph-view`, which rewrote the same sentence: keep both, without "the delete dialog". `claude/delete-unreadable` puts `wrap-anywhere` on the text of the dialog; it merges, and is then said twice.

The heads: 18-registration-display 9b37023, 16-test-gaps d9e075e, explorer-fixes f20b903, markdown-fixes e3292be, filter-and-dot-ids 4b4a608, 17-https-allowlist 6d630c9, mission-type-page 2a5e494, readable-links d8ed2f3, 5-graph-view 8560f95, 8-parent-packs dede24f, refused-roots 211542f, reread-after-change 4f07e53, delete-unreadable 62a703e, no-false-replace de9a94a, filter-choices 788125b, unlisted-roots b070e0a, narrow-top-bar 922ba74, mission-enlarged-text 3476286, mission-late-answers be42575, 15-axe-checks 4053d64. Some of these conflict with each other; that was resolved by hand once, for this test only.

| On that tree | Result |
|---|---|
| Host tests | 39 pass |
| Web UI build | passes, no budget warning |
| Unit tests | 1219 pass, 4 fail; the same 4 fail with the dialog as it was. `registration.spec.ts` of `8-parent-packs` expects a button that `no-false-replace` takes away |
| `confirm-dialog.spec.ts` | 62 pass |
| `accessibility.spec.ts`, axe in light and dark | 42 pass, 6 fail: the known clash of `15-axe-checks` and `explorer-fixes` over `activations/new` |
| `relations.spec.ts` | 50 pass, 1 fails: the known one with `narrow-top-bar` |

`claude/focus-after-retry` appeared meanwhile. It is not in that tree, because it conflicts with other branches there; with this one alone it merges without a conflict.

## Not verified

Firefox and Safari, real phones and screen readers, scroll bars that always take room, right-to-left. Firefox may make the scrolling part a stop for Tab of its own.

## The late change

The reviewer of the work package read the change that came out of the landing pass (the place of a person with a mouse, and the ring around a button). Approved; nothing blocks.

- Correct. With the keyboard, Cancel and Delete keep the focus in sight with room for the ring when the text grows to 200% and when the window shrinks to 120 px, from four starting sizes. The same holds after opening with the mouse and then pressing Tab. No observer error.
- With the mouse alone nothing scrolls, also when the text grows. Cancel can then be below the edge until the person scrolls. The specification says so now.
- Each new check fails without its part: the mouse check with `:focus` (scrolled by 79 px), the ring check without `scroll-py-2` (400 where at most 397 is allowed), "Delete deletes" when the answer is not passed on, the touch checks in all three windows when the dialog cannot scroll, and the theme check when the dark run is light. Every part was put back exactly.
- All 62 checks of the dialog pass, in light and dark.
- Scenario 4, the edge cases and the plan agree with the code.

Chromium only. The unit tests, the build and the tests of the host were not run again for this change by this reviewer.
