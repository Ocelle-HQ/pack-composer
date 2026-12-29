# Work Packages: The top bar fits a narrow screen

**Inputs**: spec.md, plan.md, research.md. The browser check is required, red first.

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | Browser check for the bar, red on the old code | WP01 | |
| T002 | Let the bar wrap, and fix it only where it is one row | WP01 | |
| T003 | Pictures before and after, looked at | WP01 | |

## Work Package WP01: The bar wraps (Priority: P1)

**Goal**: The bar fits from 320 px, covers nothing, and is unchanged from 768 px.
**Independent test**: the browser check in a trial merge with pull request 22, without and with the change.
**Prompt**: `tasks/WP01-the-bar-wraps.md`
**Requirement Refs**: FR-001, FR-002, FR-003, FR-004, FR-005

T001 Browser check for the bar, red on the old code (WP01)
T002 Let the bar wrap, and fix it only where it is one row (WP01)
T003 Pictures before and after, looked at (WP01)

**Dependencies**: none
**Risks**: a change of the look on a wide screen.
