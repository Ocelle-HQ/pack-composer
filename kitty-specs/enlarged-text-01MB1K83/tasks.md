# Work Packages: Enlarged text fits a narrow screen

**Inputs**: spec.md, plan.md, research.md. The browser checks are required, red first.

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | Browser checks for pages, tabs, states and long names, red on the old code | WP01 | |
| T002 | One style for lists of facts, used by all seven | WP01 | |
| T003 | Rows that may wrap, and names that may break | WP01 | |
| T004 | Pictures before and after, looked at; pictures at the normal text size compared | WP01 | |

## Work Package WP01: Pages fit with enlarged text (Priority: P1)

**Goal**: With text at 200% nothing is wider than the window from 320 px, and nothing changes at the normal text size where values fitted, but for the table of violations below 896 px. Closes #57.
**Independent test**: `e2e/enlarged-text.spec.ts` in a trial merge with pull request 22, without and with the change.
**Prompt**: `tasks/WP01-pages-fit.md`
**Requirement Refs**: FR-001, FR-002, FR-003, FR-004, FR-005

T001 Browser checks for pages, tabs, states and long names, red on the old code (WP01)
T002 One style for lists of facts, used by all seven (WP01)
T003 Rows that may wrap, and names that may break (WP01)
T004 Pictures before and after, looked at; pictures at the normal text size compared (WP01)

**Dependencies**: none
**Risks**: a change of the look at the normal text size; a broken label.
