# Work Packages: The top bar and the tabs fit a narrow screen

**Inputs**: spec.md, plan.md, research.md. The browser checks are required, red first.

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | Browser checks for the bar and the focus, red on the old code | WP01 | |
| T002 | Let the bar wrap, and fix it only where it is one row | WP01 | |
| T003 | Keep room for the bar when the page scrolls to something | WP01 | |
| T004 | Browser check for the tabs, red with only the bar repaired | WP02 | |
| T005 | Let the row of tabs wrap | WP02 | |
| T006 | Pictures before and after, looked at; wide pictures compared | WP02 | |

## Work Package WP01: The bar wraps and covers nothing (Priority: P1)

**Goal**: The bar fits from 320 px, covers no focus, and is unchanged from 768 px. Closes #43 and #49.
**Independent test**: `e2e/top-bar.spec.ts` in a trial merge with pull request 22, without and with the change.
**Prompt**: `tasks/WP01-the-bar-wraps.md`
**Requirement Refs**: FR-001, FR-002, FR-003, FR-004, FR-005, FR-006

T001 Browser checks for the bar and the focus, red on the old code (WP01)
T002 Let the bar wrap, and fix it only where it is one row (WP01)
T003 Keep room for the bar when the page scrolls to something (WP01)

**Dependencies**: none
**Risks**: a change of the look on a wide screen.

## Work Package WP02: The tabs wrap (Priority: P1)

**Goal**: Every tab is on screen from 320 px, and one row looks as before. Closes #48.
**Independent test**: `e2e/tabs.spec.ts` in the same trial merge.
**Prompt**: `tasks/WP02-the-tabs-wrap.md`
**Requirement Refs**: FR-005, FR-007

T004 Browser check for the tabs, red with only the bar repaired (WP02)
T005 Let the row of tabs wrap (WP02)
T006 Pictures before and after, looked at; wide pictures compared (WP02)

**Dependencies**: Depends on WP01 (the page is as wide as the bar until that fits).
**Risks**: the other users of the shared component.
