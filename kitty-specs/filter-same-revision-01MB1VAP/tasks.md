# Work Packages: One revision after a filter

**Inputs**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [quickstart.md](quickstart.md)

One package. The note, what decides it and both pages are one behaviour, and none of them can be judged alone.

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | The tests of both pages, shown failing | WP01 | |
| T002 | The pages say when list and facts may be of different revisions | WP01 | |
| T003 | Red and green proof | WP01 | |

## Work Package WP01: One revision after a filter (Priority: P1)

**Prompt**: [tasks/WP01-one-revision-after-a-filter.md](tasks/WP01-one-revision-after-a-filter.md)
**Goal**: a page never shows a list beside facts of another revision without saying so (FR-001 to FR-007).
**Independent test**: the new spec file fails on the unfixed code for the reason it names, and passes with the fix.
**Dependencies**: none in this mission. It waits for the code of `claude/mission-one-pack-revision`.

T001 The tests of both pages, shown failing (WP01)
T002 The pages say when list and facts may be of different revisions (WP01)
T003 Red and green proof (WP01)

**Risks**: the way the base finds a revision; open branches that change the same two pages; stand-ins in tests whose marks do not match.
