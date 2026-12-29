# Research: Focus after asking again

## Reproduced

In Chromium with mocked answers and in jsdom, on the mission branch of `claude/reread-after-change`:

| Case | Focus while it is read | Focus after the answer | Next Tab |
|---|---|---|---|
| later page, asked for again | body; reason and button gone | body | "Load more" below all 30 new rows; the page jumps there |
| section, asked again | on the button | body | the first link of the section |

## Who asks again, and who repairs the focus

- Every section uses `app-charter-view-frame` with a `(retry)`: some fifteen places on ten pages. A paged list uses a second frame for its later pages, on the pages of a pack and of an activation.
- `claude/filter-choices`, `organisms/kind-filter.ts`: its own button outside any frame; focus to the select. No overlap.
- `claude/18-registration-display` and what is built on it, `pages/registration.page.ts`: a frame inside the page's own `@switch`. When the holdings are read the page removes the whole frame, so the frame's effect never runs, and the page moves the focus to its heading. Its index stands in an ordinary frame. Both sides move only focus that is on the body.
- `claude/5-graph-view` moves the focus after a navigation, not after a read.

## What open branches hold

- `claude/16-test-gaps` tests both lists: a refused later page is asked for by a button named "Load more", an unavailable one by "Try again"; `moreView()` is `null` after success; `hasMore()` is true after a failure and false while a page is read.
- `claude/explorer-fixes` wraps both tables in an `@if` right above the later page, and changes the line that adds the rows.
- `claude/8-parent-packs` gives the frame a `retryLabel` for the unavailable state.

## Prototype

A prototype of the plan passed all 101 tests and the new ones, and gave in Chromium: reason, note, button and focus stay while it is read; then the focus is on the first new row, in view, without scrolling, and Tab goes to the second.
