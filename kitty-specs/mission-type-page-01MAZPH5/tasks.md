# Work Packages: The page of a mission type

**Inputs**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [quickstart.md](quickstart.md)

One package with one product commit: the page, the types and the fixture port have one cause.

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | Tests of the page with Charter's answers, seen failing | WP01 | |
| T002 | Page, types, fixture port and documentation | WP01 | |
| T003 | Red and green proof, breaks for the guards | WP01 | |

## Work Package WP01: Only what Charter answered (Priority: P1)

**Prompt**: [tasks/WP01-only-what-charter-answered.md](tasks/WP01-only-what-charter-answered.md)
**Goal**: the page of an artefact under an activation shows Charter's answer and nothing else (FR-001 to FR-005).
**Independent test**: the new spec file fails on the unfixed code for the reasons it names, and passes with the fix.
**Dependencies**: none

T001 Tests of the page with Charter's answers, seen failing (WP01)
T002 Page, types, fixture port and documentation (WP01)
T003 Red and green proof, breaks for the guards (WP01)

**Risks**: a test that passes for the wrong reason; a row hidden although Charter answered it; edits beside lines the open branches change.
