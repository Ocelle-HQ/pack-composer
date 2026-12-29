# Research: Focus after asking again

## Reproduced

In Chromium with mocked answers and in jsdom, on the mission branch of `claude/reread-after-change`:

| Case | Focus while it is read | Focus after the answer | Next Tab |
|---|---|---|---|
| later page, asked for again | body; reason and button gone | body | "Load more" below all 30 new rows; the page jumps there |
| later page, first press, nothing fails | body; button gone | body | "Load more" below all 30 new rows |
| section, asked again | on the button | body | the first link of the section |

## Who asks again, and who repairs the focus

- Every section uses `app-charter-view-frame` with a `(retry)`: some fifteen places on ten pages. A paged list uses a second frame for its later pages, on the pages of a pack and of an activation.
- `claude/filter-choices`, `organisms/kind-filter.ts`: its own button outside any frame; focus to the select. No overlap.
- `claude/18-registration-display` and what is built on it, `pages/registration.page.ts`: a frame inside the page's own `@switch`. When the holdings are read the page removes the whole frame, so the frame's effect never runs, and the page moves the focus to its heading. Its index stands in an ordinary frame. Both sides move only focus that is on the body.
- `claude/5-graph-view`, `pages/relations.page.ts`: `handFocusOn()` moves the focus to the page's heading when the focused element is gone, also after a read, and does not check for the body. Merged, that comes first, and the frame leaves it there.

## What open branches hold

- `claude/16-test-gaps` tests both lists: a refused later page is asked for by a button named "Load more", an unavailable one by "Try again"; `moreView()` is `null` after success; `hasMore()` is true after a failure and false while a page is read.
- `claude/explorer-fixes` wraps both tables in an `@if` right above the later page, and changes the line that adds the rows.
- `claude/readable-links` shows an artefact without a link when Charter gives none.
- `claude/18-registration-display` and `claude/8-parent-packs` give the frame a `retryLabel` for the unavailable state.

## Prototype

In Chromium, for a later page that is refused and one that is unavailable, for a first press, and for sections: note, reason, button and focus stay while it is read; then the focus is on the first new row, in view, without scrolling, and Tab goes to the second. In a section it is on the section, and Tab goes to its first link.

## Review of the spec and the plan

Two fresh reviewers, one for behaviour and accessibility, one for architecture and the open branches. Both: sound, with these findings.

| Finding | Outcome |
|---|---|
| The list is read anew while a later page is asked for: the focus went to an old row, and could end on the body | `lastPageStart()` is `null` then; an edge case and a test |
| Nothing came and there is no more: the focus was on an empty box without a name | it is named "End of the list" |
| A focused section has no role and no name | role `group` and a name, given with the focus |
| The Chromium script answered "unavailable" in a way that counts as refused | corrected and run again |
| "Pressed twice: one request" is not true of sections | the edge case speaks of later pages |
| Why `tabindex` comes late was put too strongly | corrected |
| On a very small window the new row can be under the top bar | accepted, written down |
| The focus moves twice on the page of relations of `claude/5-graph-view` | with the final code the frame looks last, so it moves once, to that page's heading (read, not run) |
| An empty list that ends empty loses the focus, once merged with `claude/explorer-fixes` | the section takes it; a test |
| Merge notes incomplete | completed |

The first press of "Load more" (#63) joined the scope after that review. The plan changed for it: "Decision: what stands below a list". The review of the tasks covers it.

## Review of the tasks and the changed plan

A fresh reviewer, with a prototype of the change. The design is right; changes requested, all small and all made.

| Finding | Outcome |
|---|---|
| The list is read anew after "Load more" was pressed, and that read fails or is empty: the focus ends on the body | the frame watches its content as well; what stands below the list watches whether there is more; tests on both pages |
| The red proof does not compile, because one spec imports the new organism | that spec is gone; its cases are in the other two |
| The name "End of the list" stays when there is more again | "After the list" |
| Branches in `later-page.ts` that nothing needs | removed |
| No test for focus that is moved while the answer is drawn | one for each repair |
| `preventScroll` on the frame's button is not tested | tested |
| The lines for `docs/architecture.md` no longer fit the base | written anew |

## Seen in Chromium with the final code

As with the prototype, on the page of a pack (refused, unavailable and first press) and on the list of activations. One limit: the reason is taller than "Load more". When the person pressed at the lower edge of the window, the reason comes into view there and its button, which has the focus, can stand just below the edge. The page does not scroll there by itself, by the rule of the specification.

On the Connection page, focus on the summary or on a link in the Charter section goes to "Read it again" when the re-read is refused. On the page of an activation, focus on "Load more" goes to the button when the list is read anew and fails.

One more limit: the packs that an activation builds on stand in a part that the page removes, section and all, when the activation cannot be read. Focus in there is lost, as before.
