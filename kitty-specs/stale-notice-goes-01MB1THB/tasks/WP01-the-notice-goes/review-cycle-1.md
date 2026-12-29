---
affected_files: []
cycle_number: 1
mission_slug: stale-notice-goes-01MB1THB
reproduction_command:
reviewed_at: '2026-12-29T21:34:17Z'
reviewer_agent: claude
wp_id: WP01
---

# Review of WP01: one thing to fix

The behaviour is right in every case tried. One part of the change has no test that notices when it is broken, and the red proof says otherwise.

## Must be fixed

**1. No test holds the change in `select()`, and `red-proof.md` says that each part was broken.**

In `state/activation.state.ts`, `select()` now calls `this.tell(...)` where it called `this.outcome.set(...)`. That is what keeps the notice when a person comes back to an activation (an edge case in `spec.md`, and a row in the plan's table on what counts as "read again").

- Put `this.outcome.set(this.untold.get(activationId) ?? null)` back: all 86 tests of the notice, the focus and the late answers still pass.
- The test "is told to a person who comes back to the activation, and goes once it is read again" cannot see it, because nothing was read again before the change, so the remembered counts are 0 either way.
- With the line put back, the fault is real. Press "Read again", press Exclude, go to another activation, let the 412 come, and come back: the notice is gone at once, and the person is never told that nothing was written. A test with that one extra "Read again" passes on the commit and fails with the line put back.
- `red-proof.md` says "Each part of the fix was broken alone". This part is not in its table. The work package asks for a break for each part, and the project charter for a test that fails without the fix.

To do: read the activation again once before the change in that test (or in one beside it), show that it fails with the line put back, and add the break to the table. Correct the numbers of tests if they change. The product code needs no change.

## Small, in the same round

**2. A title does not fit its test.** "is told anew when a second change is refused while the activation is read again": in the test the change is made during the reading, but it is refused after the answer. When it is refused before the answer, the notice stays beside the new state until the next reading. That follows from the edge case about a reading already under way, so it is no fault, but the title should say which order is tested.

## Checked and found right

- Without the product change, 18 of the 23 new tests fail, each on the assertion it is about, as recorded.
- The 13 recorded breaks give the recorded numbers.
- 307 web UI tests and 20 host tests pass. The build gives no warning.
- In Chromium, for both buttons: the notice stays during the reading and after a failure, goes with the answer, and the focus is on "Read again" or on the chosen tab. It also stays right with the button under Document, an open confirmation, "Dismiss" and another tab.
- Other notices stay. The lines in `docs/architecture.md` are true.

## Not checked

The merge with the open branches, which belongs to the landing check, and a screen reader.
