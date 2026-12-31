---
affected_files: []
cycle_number: 1
mission_slug: dialog-fits-01MB1NZ5
reproduction_command:
reviewed_at: '2026-12-29T20:26:19Z'
reviewer_agent: claude::reviewer-renata
wp_id: WP01
---

# Review of WP01: changes requested

One small fault blocks. Everything else asked for in the spec holds.

**Issue 1 (blocking): when the text grows, the button that has the focus ends partly outside the window.**
User story 1, scenario 4 (FR-001).

- Seen: window 390 x 400, text at 100%, dialog open, focus on Cancel; set the text to 200%. Cancel comes to rest at 341 to 405 in a window of 400. Delete (after one Tab) comes to rest at 339 to 403. It stays so.
- Cause: the buttons have a transition of 0.15 s on all properties. The observer looks at the content only, whose size changes at once, so the scroll happens while the button is still growing. With transitions switched off both buttons end at exactly 400.
- The check "stays on screen with the focus when the window shrinks or the text grows" misses it: it first goes through a window 120 px high, which leaves the dialog scrolled, and it does not wait for the transition.
- Change: let the observer look at the parts of the dialog too, for example `for (const part of [content, ...content.children]) observer.observe(part);`. Tried: both buttons end at 336 to 400, and all 24 checks pass.
- Check: open at 390 x 400 with text at 100%, set 200%, call `settle(page)`, then expect the whole button in the window. Without `settle` the check can pass before the button has grown. It must fail on the present code.

**Issue 2 (not blocking): a title that grows while the dialog is open can push the focused button out of sight.**
The same cause: at the greatest height the size of the content does not change. No page does this today. The change for issue 1 probably covers it; this was not tried.

## Checklist

1. Dead code: PASS. 2. Synthetic fixture: PASS. 3. Silent empty return: PASS (the way out without `ResizeObserver` is for the unit tests, which have no layout). 4. FR coverage: PASS, but for the gap in issue 1. 5. Frozen surface: PASS. 6. Locked decision: PASS. 7. Shared files: N/A. 8. Production fragility: PASS.
