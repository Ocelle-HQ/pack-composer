---
affected_files: []
cycle_number: 1
mission_slug: explorer-axe-checks-01MAYYED
reproduction_command:
reviewed_at: '2026-12-28T19:12:47Z'
reviewer_agent: claude::reviewer-renata
wp_id: WP01
---

**Review of WP01 at eca3e30: no blocking finding.** The package goes back for these small additions before approval.

1. **Pack page readiness depends on a fixture value.** `text(page, 'sha256:p')` breaks when the fixture's `pack()` answers with the matching offering entry, which a parallel change plans. Assert the shown revision by its label instead: `page.locator('dt:text-is("Revision") + dd', { hasText: /^sha256:/ })`.
2. **A failed `kinds` read goes unnoticed.** The Artefacts and Effective tabs then show the Kind filter without options. Expect a kind option in both.
3. **The Findings heading level has no guard**, since the fixture always reports a tension too. Add a unit test for a report with findings only, in a new `governance-reports.spec.ts` (another change edits `organisms.spec.ts`).
4. **`less@4.5.1` may run its postinstall**, which calls `pnpm exec playwright install`. With Playwright now a dependency, a local install could download browsers unasked. Set its `allowScripts` entry to `false`.
