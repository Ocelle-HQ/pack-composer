# Work Packages: The question before a deletion fits a small window

**Inputs**: spec.md, plan.md, research.md. The browser checks are required, red first.

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | Browser checks, red on the old code | WP01 | |
| T002 | The dialog scrolls, long ids break, the focus starts on the title where it must scroll | WP01 | |
| T003 | Pictures before and after; pictures where it fits compared | WP01 | |

## Work Package WP01: The dialog fits (Priority: P1)

**Goal**: The question before a deletion can be read and answered at any window and text size, and looks as before where it fits. Closes #64.
**Independent test**: `npm run test:a11y -- confirm-dialog`, without and with the change.
**Prompt**: `tasks/WP01-dialog-fits.md`
**Requirement Refs**: FR-001, FR-002, FR-003, FR-004, FR-005

T001 Browser checks, red on the old code (WP01)
T002 The dialog scrolls, long ids break, the focus starts on the title where it must scroll (WP01)
T003 Pictures before and after; pictures where it fits compared (WP01)

**Dependencies**: none
**Risks**: the measurement comes after the library sets the focus; a scroll bar where the dialog fits.
