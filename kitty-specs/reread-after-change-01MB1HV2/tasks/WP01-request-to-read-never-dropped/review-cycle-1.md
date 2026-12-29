---
affected_files: []
cycle_number: 1
mission_slug: reread-after-change-01MB1HV2
reproduction_command:
reviewed_at: '2026-12-29T19:04:30Z'
reviewer_agent: claude::reviewer-renata
wp_id: WP01
---

# Review of WP01, first round: changes needed

The mechanism is sound: red proof, breaks and counts were repeated, and 400 random orders found no older answer shown and no view left refreshing.

1. **Must fix.** The page test does not check that the change is on the page, and its Charter stores every selection as a directive, so the row never shows as selected. Store it under its kind and assert the row.
2. **Should fix.** A waiting read is still sent when the choice goes away, because Angular does not stop a load when the params become undefined. Check the params as well, with a guard test.
3. **Should fix.** `red-proof.md` says that no break was found for "sends nothing while nothing is chosen". There is one: give Angular the request also when nothing is chosen.
4. Nit. "Another choice" fails on break 1 as well.
5. Nit. One "Read again" sends seven requests at once and eight in all; the text says seven.
6. Nit. One assertion on `refreshing ?? …` is hard to read.
7. Nit. The registration test counts reads of the offering only; its title promises more.
