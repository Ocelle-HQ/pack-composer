# Work Packages: A long list keeps its rows

**Inputs**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [quickstart.md](quickstart.md)

One package with two commits: the page size first, so that the tests of the repair fail for their own reason without it.

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | The list of an activation can name a page size | WP01 | |
| T002 | The shared list reads as many rows as were shown | WP01 | |
| T003 | Red and green proof | WP01 | |

## Work Package WP01: A long list keeps its rows (Priority: P1)

**Prompt**: [tasks/WP01-a-long-list-keeps-its-rows.md](tasks/WP01-a-long-list-keeps-its-rows.md)
**Goal**: a change or a re-read leaves a long list as long as it was (FR-001 to FR-004).
**Independent test**: the new spec files fail on the unfixed code for the reason they name, and pass with the fix.
**Dependencies**: none

T001 The list of an activation can name a page size (WP01)
T002 The shared list reads as many rows as were shown (WP01)
T003 Red and green proof (WP01)

**Risks**: lines next to those of `claude/explorer-fixes`; one test of the base that demands the bug.
