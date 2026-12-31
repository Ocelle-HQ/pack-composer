---
affected_files: []
cycle_number: 1
mission_slug: mission-type-page-01MAZPH5
reproduction_command:
reviewed_at: '2026-12-29T01:39:48Z'
reviewer_agent: claude::reviewer-renata
wp_id: WP01
---

# Review feedback, cycle 1: rejected for the documentation

The code is right. No behaviour defect was found.

1. **Must fix.** The new rule in `docs/architecture.md` is not true of the code: `offering-table.ts` shows a dash for a level Charter did not answer, and `activation-table.ts` an empty cell for a missing revision. Limit the rule to the page of an artefact under an activation, and list the dash under "Found nearby".
2. **Low.** The link's pack is not pinned: a fixed `foundation` in the link passes all tests. Check the link in the asset test, whose pack is `writing`.
3. **Low.** Two comments are slightly untrue: a mission type's answer does have `_links`; and Charter never answers a mission type without a title.
4. **Note, no change needed.** Showing "Required" by a list of kinds passes. By today's contract the result is the same.
