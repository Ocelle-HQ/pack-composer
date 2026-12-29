# Work Packages: Register's notice stops asking for what is done

**Inputs**: spec.md, plan.md, research.md. Tests are required, red first.

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | Tests for the three states of the notice and for the focus, shown red | WP01 | |
| T002 | Say how the reading after a 412 stands, and word the notice by it | WP01 | |
| T003 | Keep the focus when the notice's button goes | WP01 | |
| T004 | Architecture document | WP01 | |

## Work Package WP01: The notice asks only for what is not done (Priority: P1)

**Goal**: After a 412 the notice asks for a reading only while there is none, and always says that nothing was registered and why.
**Independent test**: the registration page over a port that refuses with 412 and whose readings succeed, wait or fail.
**Prompt**: `tasks/WP01-notice-asks-only-for-what-is-not-done.md`
**Requirement Refs**: FR-001, FR-002, FR-003, FR-004, FR-005

T001 Tests for the three states of the notice and for the focus, shown red (WP01)
T002 Say how the reading after a 412 stands, and word the notice by it (WP01)
T003 Keep the focus when the notice's button goes (WP01)
T004 Architecture document (WP01)

**Dependencies**: none
**Risks**: saying "now shows" when the pack could not be read; a conflict with pull request 40.
