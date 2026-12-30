# Work Packages: Refused packs on the Packs tab

**Inputs**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [quickstart.md](quickstart.md)

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | Tests of the section, seen failing on the unfixed code | WP01 | |
| T002 | Show refused closures, choices or "none" in the section, with its line in the documentation | WP01 | |
| T003 | Proof: red, green, breaks of the guard, whole suites and build | WP01 | |

## Work Package WP01: Refused packs on the Packs tab (Priority: P1)

**Prompt**: [tasks/WP01-refused-root-packs.md](tasks/WP01-refused-root-packs.md)
**Goal**: the section says what Charter said, and a save keeps what has no box (FR-001 to FR-005).
**Independent test**: the new spec file fails on the unfixed code for the reasons it names, and passes with the fix.
**Dependencies**: none

T001 Tests of the section, seen failing on the unfixed code (WP01)
T002 Show refused closures, choices or none in the section, with its line in the documentation (WP01)
T003 Proof: red, green, breaks of the guard, whole suites and build (WP01)

**Risks**: a test that finds the words elsewhere on the page; edits beside lines the open branches change.
