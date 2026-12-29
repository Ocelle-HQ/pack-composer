# Work Packages: Load more after a change

**Inputs**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [quickstart.md](quickstart.md)

One package with one commit: every part of it is needed for the button to work.

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | The list starts over after a refused place, and only then | WP01 | |
| T002 | The page says so, and reads the rest of an activation again | WP01 | |
| T003 | Red and green proof | WP01 | |

## Work Package WP01: A list that lost its place starts over (Priority: P1)

**Prompt**: [tasks/WP01-a-list-starts-over.md](tasks/WP01-a-list-starts-over.md)
**Goal**: "Load more" after a change leads on (FR-001 to FR-005).
**Independent test**: the new spec files fail on the unfixed code for the reason they name, and pass with the fix.
**Dependencies**: none

T001 The list starts over after a refused place, and only then (WP01)
T002 The page says so, and reads the rest of an activation again (WP01)
T003 Red and green proof (WP01)

**Risks**: the base can still change in `paged-list.ts`; tests of open branches use a 400 without a code as an example of any refusal.
