# Work Packages: A change during a re-read is read again

**Inputs**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [quickstart.md](quickstart.md)

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | Tests of the mechanism and of two pages, seen failing on the unfixed code | WP01 | |
| T002 | Every request leads to a read, with its line in the documentation | WP01 | |
| T003 | Proof: red, green, breaks of the guards, whole suites and build | WP01 | |
| T004 | Tests of the sign, seen failing on the unfixed code | WP02 | |
| T005 | Say in every state that a section is read again, once for the page | WP02 | |
| T006 | Proof: red, green, breaks, whole suites and build | WP02 | |

## Work Package WP01: A request to read is never dropped (Priority: P1)

**Prompt**: [tasks/WP01-request-to-read-never-dropped.md](tasks/WP01-request-to-read-never-dropped.md)
**Goal**: the page ends on an answer read after the latest request (FR-001 to FR-005).
**Independent test**: the new tests fail on the unfixed code for the reasons they name, and pass with the fix.
**Dependencies**: none

T001 Tests of the mechanism and of two pages, seen failing on the unfixed code (WP01)
T002 Every request leads to a read, with its line in the documentation (WP01)
T003 Proof: red, green, breaks of the guards, whole suites and build (WP01)

**Risks**: every Charter-backed section rests on this one function.

## Work Package WP02: Say that a section is read again (Priority: P1)

**Prompt**: [tasks/WP02-say-that-it-reads-again.md](tasks/WP02-say-that-it-reads-again.md)
**Goal**: a new read is seen in every state, said once, and does not take the focus (FR-006 to FR-008).
**Independent test**: the new tests of the frame and of the note fail on the unfixed code and pass with the fix.
**Dependencies**: WP01

T004 Tests of the sign, seen failing on the unfixed code (WP02)
T005 Say in every state that a section is read again, once for the page (WP02)
T006 Proof: red, green, breaks, whole suites and build (WP02)

**Risks**: the frame stands around every section.
