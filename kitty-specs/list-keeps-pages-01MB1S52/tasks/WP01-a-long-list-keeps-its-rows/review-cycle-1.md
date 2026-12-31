---
affected_files: []
cycle_number: 1
mission_slug: list-keeps-pages-01MB1S52
reproduction_command:
reviewed_at: '2026-12-29T21:15:40Z'
reviewer_agent: claude
wp_id: WP01
---

# Review of WP01: changes requested

One change is required. Everything else checked holds.

## Required

1. **The button starts over after every refusal** (`web-ui/src/app/features/charter/state/paged-list.ts`, `loadMore`: `if (inPart && more()?.status === 'refused')`).
   The requirement was made narrower after this package went to review: only a `400` without a problem code, Charter's answer to a cursor of another state, may start the list over. After any other refusal (401, 403, 404, 500, a 400 with a code) the button asks for the rest with the same cursor, and the rows stay.
   Tried: 200 of 300 rows read again, then the second part refused with each of these. The press asked for the first page without a cursor in all five cases. When the refusal lasted, all 200 rows went away.
   - Correct the condition and its comment.
   - Test each kind of refusal: the cursor that is asked for, and that the rows stay when it is refused again. The present tests only use a 400 without a code, so they stay valid.
   - Say the same in `spec.md` (story 2, scenario 3), `plan.md` ("What is shown meanwhile") and `docs/architecture.md` ("A list keeps its length"), and in `research.md` where it repeats the old rule.

## Small, not a reason to reject

2. `docs/architecture.md`, "in pages as large as Charter allows": true for an activation only. The list of a pack names no size and is read in pages of Charter's own size.
3. `paged-list.ts`, `start`: no test fails when `inPart = false` is left out. An ordinary refusal after a whole re-read would then start over. One assertion would hold it.
4. `paged-list.ts`, last line of `read` (`wanted = Math.max(...)`): no test fails without it, and 3000 random sequences did not either. `loadMore` sets the length already. Remove it, or show the case that needs it.
5. `red-proof.md`: `&lt;tr&gt;` in the table can be written as code.
