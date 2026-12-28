---
affected_files: []
cycle_number: 1
mission_slug: charter-test-gaps-01MAYYAM
reproduction_command:
reviewed_at: '2026-12-28T19:02:46Z'
reviewer_agent: claude::reviewer-renata
wp_id: WP01
---

# WP01 review feedback

Changes requested: four behaviours the requirements name can be broken with every test still green. Each was run as a mutation (list: `/tmp/claude-0/s/881031732839/scratchpad/rev.json`). The fixes below were tried in a private copy: green unmutated, and red by an assertion under the mutation.

1. **FR-008, `state/registration-following.spec.ts`, after `submit('b')`** (R12, R13). Green when the earlier registration stays shown until the new one is accepted, and when it is still read until then. The test accepts B at once and never looks in between. After `expect(sent)...` add:
   ```ts
   expect(state.inHand()).toMatchObject({ packId: 'b', following: true, result: null });
   await pass(LONG);
   expect(readIds()).toHaveLength(readsOfA);
   ```
2. **FR-004, FR-005, `organisms/pack-chooser.spec.ts`, 'can be saved only while the choice differs'** (R07). Green when a stored pack removed and put back moves to the end. `bravo` is the last stored pack, so the wrong order equals the right one. Remove and put back `delta` instead.
3. **FR-002, `state/paged-list.spec.ts`, "previous filter's first page"** (R03). Green when a late refusal of the old first page replaces the new rows. Make it an `it.each` over the page and `refused(PROBLEM)`, and check that `view().status` is `ready`.
4. **FR-001, FR-002, `state/paged-list.spec.ts`, "drops the previous filter's %s"** (R04). Green when the old cursor outlives a filter change until the new first page is in. After `choose('b')` add `list.loadMore(); expect(asked).toHaveLength(3);`.

Add these mutations (R03, R04, R07, R12, R13) to the package's list.

Optional:
- `paged-list.spec.ts`, `rows()`: a last page always has a null cursor, so ignoring `hasNextPage` stays green (R01).
- `registration-form.spec.ts`, 'carries nothing of a git source': the other direction (a digest carried into another source) is not checked (R11).
- `activation-delete.spec.ts`: nothing shows that 'Save packs' is disabled before a change on the activation page (R19).
- `load-more.spec.ts`: check the row count too; with no rows, `rows()[0]` fails with an unclear message.
