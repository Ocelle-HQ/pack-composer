---
affected_files: []
cycle_number: 2
mission_slug: focus-after-retry-01MB1MMP
reproduction_command: spec-kitty agent tasks move-task WP01 --to approved --mission focus-after-retry-01MB1MMP --agent claude::reviewer-renata
reviewed_at: '2026-12-29T20:15:18Z'
reviewer_agent: claude::reviewer-renata
wp_id: WP01
---

Approved by claude::reviewer-renata: approval:WP01

## The finding of the first review

Fixed. The frame now looks where the focus is as soon as it has its new view, before the page removes what it shows only with an answer.

- In Chromium, on the Connection page: from the summary and from "Browse the offering", the focus goes to "Read it again" when Charter refuses. Before, it fell to the body.
- With both tables of artefacts in an `@if`, as an open branch has them, focus on a link in a row goes to "Try again" when the list is read anew and fails.
- With the frame as it was before, the 4 new tests for such content fail, each on the focus, and all others pass.

## Also checked

- The whole web suite passes: 168 tests. The build gives no warning.
- On the code before the mission, the tests for sections give 14 failures and 5 passes, as the red proof says.
- In Chromium, "Load more" and asking again still lead to the first new row, and to the section. Tab goes on from there, and nothing else moved.
- The plan, the research and the red proof say what the code does. The part with the packs of an activation is named as a limit.

## Left as it is

- `linkIn()` stands in both tables. Two short methods are fine.
- The red proof counts the tests as if this fix were part of the first commit. That becomes true when the history is folded.

## Not checked

axe, and a real merge with the open branches. The host tests were run in the first review; nothing in the host changed since.
