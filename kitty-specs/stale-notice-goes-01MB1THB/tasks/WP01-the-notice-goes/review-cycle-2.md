---
affected_files: []
cycle_number: 2
mission_slug: stale-notice-goes-01MB1THB
reproduction_command: spec-kitty agent tasks move-task WP01 --to approved --mission stale-notice-goes-01MB1THB --agent claude
reviewed_at: '2026-12-29T21:40:47Z'
reviewer_agent: claude
wp_id: WP01
---

# Second review of WP01: approved

Both findings of the first review are repaired. The product code of this mission is the same as then.

## Checked

- The test for coming back to an activation now reads once before the change. With the old line put back in `select()`, that test fails, and it alone.
- The other new title now says what its test does: the second change is made during the reading and refused after it.
- The newest base is merged without a conflict. Apart from the new spec file, no test of the base is edited by this mission.
- On the merged base 311 web UI tests and 20 host tests pass, and the build gives no warning.
- With the product files of the base, 18 of the 23 tests of the notice fail, each on what it is about.
- All 14 recorded breaks were made again. Each is noticed.
- In Chromium the notice and the focus behave as before the merge: both buttons, a failed reading, the delete at the revision of Charter's list, the button under Document, an open confirmation, "Dismiss" and another tab.

## Found, and not in the way of the approval

Two numbers in `red-proof.md` are out of date:

- "a reading asked for before the notice counts" makes 3 tests fail, not 2. The test that was changed notices it now too.
- The tests run for the breaks are 88 on the merged base, not 86.

## Not checked

The merge with the other open branches, which belongs to the landing check; a screen reader; the number of requests by measurement; what the records say about Register and about the prototype.
