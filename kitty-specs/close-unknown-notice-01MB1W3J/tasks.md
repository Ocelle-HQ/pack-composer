# Work Packages: The notice about an unknown outcome can be closed

**Inputs**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md)

One package with one commit.

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | The failing tests, shown red | WP01 | |
| T002 | The button and the document | WP01 | |
| T003 | Breaks, whole suites, the build and the pictures | WP01 | |

## Work Package WP01: The unknown outcome can be closed (Priority: P1)

**Prompt**: [tasks/WP01-the-unknown-outcome-can-be-closed.md](tasks/WP01-the-unknown-outcome-can-be-closed.md)
**Goal**: the notice about an unknown outcome has the "Dismiss" of the others (FR-001 to FR-003).
**Independent test**: the three new tests fail on the unfixed code because there is no "Dismiss", and pass with it.
**Dependencies**: none

T001 The failing tests, shown red (WP01)
T002 The button and the document (WP01)
T003 Breaks, whole suites, the build and the pictures (WP01)

**Risks**: the notice closes by itself; the focus is lost; a conflict with an open branch.
