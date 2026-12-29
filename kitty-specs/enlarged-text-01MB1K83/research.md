# Research

Measured in Chromium only, on the branch of the mission narrow-top-bar with the fixture build of pull request 22, text at 200% through the root text size. Every page and every tab, with all details open, at nine widths from 320 to 1280 px.

## What is too wide at 200%

| Where | Needs | Too wide at | Cause |
|---|---|---|---|
| Connection | 555 px | 320 to 480 | list of facts in two columns |
| Effective artefact | 499 | 320 to 480 | the same |
| A pack | 388 | 320, 360 | the same |
| An activation, its head | 321 | 320 | the same |
| New activation, and the packs of an activation | 403 | 320 to 390 | name, version and level in one row that does not wrap |
| An activation, Skipped | 368 | 320, 360 | heading and count in one row that does not wrap |
| Register, a pack of your own | 402 | 360, 390 | two buttons in one row that does not wrap |
| An activation, Document | 790 | 640, 768 | two columns by a media query, which does not see enlarged text |
| A refusal with a long code | 324 | 320 | the code does not break |

What only shows after an action, or with other answers of Charter, found by the reviewer of the plan (200%, at 320 px):

| Where | Needs | Cause |
|---|---|---|
| New activation, after choosing a pack | 346 | button and count in one row |
| A change that is done | 340 | heading and "Dismiss" in one row |
| A registration from the index | 576 | an address in the heading |
| A refusal with violations | 611 to 1649; at 100% up to 826 | a table without a frame, long codes |
| A result with long codes, a refused closure, the document view | 432 to 632 | long strings do not break |
| A name of 40 characters in the path at the top | 514 | the list there sets `break-word` itself |

The tabs of a pack and of Register, named in the research of the mission before, fit since that mission.

At 100% all pages fit with the short names of the fixtures.

## The rule

- The shell is a size container since the mission before. In a container query `rem` follows the text on the page.
- 20rem is 320 px at 100% and 640 px at 200%. So a list that has two columns from 20rem never changes at 100% in a window of 320 px or more.
- `overflow-wrap: anywhere` (`wrap-anywhere`) also lowers the least width of an element. `break-word` does not, so a grid column or a flex item would stay as wide as the longest name. It is inherited, so it can stand on the list or the head.

## Together with the open work

No conflict with pull request 22 or most other open branches. These rewrite the same lines:

- `effective-artifact.page.ts` with 5-graph-view and mission-type-page (they conflict with each other there as well): take their lines, and give the `<header>` `wrap-anywhere` and the `<dl>` `fact-list gap-y-1 text-sm`.
- `pack-chooser.ts` with unlisted-roots: take its lines, and give the `<label>`, the name and the last row the classes of this mission.

- `activation.page.ts` with 5-graph-view, which adds the button "Relations" to the head: take its lines and keep `flex flex-wrap gap-2` on the row. Without `flex-wrap` the head is 478 px wide at 320 and 390 px with text at 200%.

The relations page, its card and an activation that Charter cannot read get the new list from `open-work.patch`.

## Tried and dropped

- Letting the heading beside "Dismiss" shrink in place of wrapping the row: the page fits, but "Dismiss" breaks into pieces. A check for broken button labels was added and caught it.
- A rule for every `select`: no known kind has a name long enough to need it.
- Breaking long codes in the three columns of the violations: the page fits, but at 200% on a phone the columns are a letter wide, and at 100% short words break on a wide window too. Found by the reviewer of the work package.
- A frame that scrolls for that table: see `plan.md`.

## Results

- Browser checks: 48 (24, each in light and dark). On the branch of the mission before 40 fail and 8 pass; with the change all pass. On the first version of the change 6 fail: the table of violations and "Dismiss", found by its reviewer, and the buttons in the head of an activation, which fitted by a quarter of a pixel, found by the landing review.
- Pictures at the normal text size, all pages and tabs with details open, 320, 390, 768 and 1280 px, light and dark: 136 pairs, the same. In some runs one pair differed, each time another one; the same tab taken 25 times at two widths was the same on both builds, so this is the moment of the picture, not the change.
- Pictures at the normal text size of states after an action, refusals and long values, six widths: the same where the content fitted into its frame before. They differ where a value ran into or over the edge of its frame, and in the table of violations below 896 px.
- axe (WCAG 2.2 A and AA): no violation on nine pages with all their tabs, at 320 px with text at 200% and at 1280 px at 100%, light and dark, before and after; none on a refusal with violations at 320, 390 and 1280 px.
- The tree of Chromium for screen readers has the same table, rows, cells and column headers at 320, 390 and 1280 px as before, so no roles are set by hand.
- Not checked: Firefox, Safari, a screen reader. Another browser may drop the roles when rows are blocks.

## For pull request 40

It lets every cell of the same table break (`break-all`, `wrap-anywhere`). Alone, that gives columns a letter wide at 200%, as our first version did. With both in, the blocks below 56rem repair it; from 56rem its codes still break where the browser gives the detail more room.
