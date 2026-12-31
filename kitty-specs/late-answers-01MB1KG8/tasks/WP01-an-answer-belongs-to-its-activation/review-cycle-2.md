---
affected_files: []
cycle_number: 2
mission_slug: late-answers-01MB1KG8
reproduction_command: spec-kitty agent tasks move-task WP01 --to approved --mission late-answers-01MB1KG8 --agent claude::reviewer-renata
reviewed_at: '2026-12-29T20:52:59Z'
reviewer_agent: claude::reviewer-renata
wp_id: WP01
---

Approved by claude::reviewer-renata: approval:WP01

# Review of WP01: approved

Nothing must be fixed before this lands.

## What was checked, in a separate clone

- The whole web suite (140 tests), the host tests (20) and the build pass. No existing test was changed.
- On the base, 22 of the 26 new tests fail with the messages that red-proof.md gives. The other 4 pass there: they are the stated guards.
- 16 breaks of the repair, one at a time. 13 make a new test fail. A 14th, a second delete of an unread activation, is caught by an existing test. The other two are in the first finding.
- 7 further tests of my own, all passing: back and forward through the history with the answer told once and a second delete afterwards; a done delete while another page fails to load; a second delete of an unread activation after coming back; a create while two slow pages are asked for one after the other; a new activation's page that does not open; a refused create, also while another page is loading.
- docs/architecture.md says what the code does. The added product code, tests and document hold no machine paths, personal details, company names or model names.

## Findings

1. Minor, a test is missing. No test notices when "New activation" stays locked after it has tried to go on (`busy.set(false)` in the effect of new-activation.page.ts). red-proof.md names the line beside it as untested, but not this one. The code is right. Smallest fix: one test in which the navigation does not succeed, which expects one call and a free button.
2. Minor, the record. "The review gate" in landing-review.md still says that the package stands at "in review" and that the verdict was not accepted. Smallest fix: bring that paragraph up to date.
3. Nit. activation.state.ts imports from `@angular/core` twice. The reason is written down; join them when the other branch is in.

The limits named in the plan are real and are described correctly, above all that the answer and the lock are lost once the page is left (#61).
