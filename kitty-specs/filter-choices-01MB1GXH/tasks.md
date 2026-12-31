# Work Packages: Filter choices that Charter answers

**Inputs**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [quickstart.md](quickstart.md)

One package, because both bugs change `activation.state.ts` and `docs/architecture.md`, and a file has one owner. It holds one commit for each bug.

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | #41: offer only states in the State filter | WP01 | |
| T002 | #45: say at the Kind filters what became of the kinds, and ask again | WP01 | |
| T003 | Red and green proof for each commit | WP01 | |

## Work Package WP01: Filter choices that Charter answers (Priority: P1)

**Prompt**: [tasks/WP01-filter-choices.md](tasks/WP01-filter-choices.md)
**Goal**: every state on offer gets an answer, and kinds that could not be read are not shown as none (FR-001 to FR-006).
**Independent test**: the two new spec files fail on the unfixed code for the reason they name, and pass with the fix.
**Dependencies**: none

T001 #41: offer only states in the State filter (WP01)
T002 #45: say at the Kind filters what became of the kinds, and ask again (WP01)
T003 Red and green proof for each commit (WP01)

**Risks**: a test that passes for the wrong reason; focus that jsdom keeps and a browser drops; edits beside lines the open branches change.
