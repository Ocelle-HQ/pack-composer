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

## Not verified

Firefox and Safari, real phones and screen readers, scroll bars that always take room, right-to-left. Firefox may make the scrolling part a stop for Tab of its own.
