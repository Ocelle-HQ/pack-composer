---
affected_files: []
cycle_number: 1
mission_slug: focus-after-retry-01MB1MMP
reproduction_command:
reviewed_at: '2026-12-29T20:08:17Z'
reviewer_agent: claude::reviewer-renata
wp_id: WP01
---

**Issue 1 (must be fixed): focus in the content of a section is still lost when the page wraps that content in `@if` or `@for`.**

The specification says that focus on something in a section's content goes to the button that asks again, or to the section, when the content goes. `docs/architecture.md` and the message of the first commit say the same. It holds only where the content is an element that the page itself always keeps, such as a table.

Why: the frame looks at the focus in an effect. Angular runs that effect after the page's own template has been updated. An `@if (….view().data; as x)` around the content has removed it by then, the focus is already on the body, and the frame does nothing. The comment "This runs before the answer is drawn, while what it takes away is still there" is not true for such content.

Seen in Chromium with the final code, on the Connection page: press "Read again", press Tab once (the summary "Pack schema versions Charter reads") or twice ("Browse the offering"), let Charter refuse. The section shows "Read it again", and the focus is on the body. The same in jsdom on the real page, for both elements.

It also reaches further once the explorer fixes are merged: they put `@if (….data?.length)` around both tables of artefacts. With the tables wrapped like that, focus on a link in a row falls to the body when the list is read anew and fails. Without the wrapping it goes to "Try again".

The tests miss it because the content in `charter-view-frame-focus.spec.ts` is a plain button that is always in the template.

Suggested repair: look at the focus in `ngOnChanges` of the frame instead of in an effect. Angular calls it as soon as the frame has its new view, before the page's `@if` inside the frame is evaluated. The rest can stay as it is. Tried: all 163 tests pass unedited, as do new ones for content in `@if` and in `@for`, for the Connection page, and for the wrapped tables.

Please add red-first tests for content in an `@if`, and for one real page (Connection), and correct the comment, the red proof and the plan's "how the frame knows".

**Not blocking**

- The packs that an activation builds on stand in a section that the page removes, with its frame, when the activation cannot be read. Focus in there is lost, as before. By the rule that no page repairs the focus this can stay, but it should be named as a limit in `research.md`.
- `linkIn()` is the same in both tables.
- `later-page` is not in alphabetical order in `organisms/index.ts`.
