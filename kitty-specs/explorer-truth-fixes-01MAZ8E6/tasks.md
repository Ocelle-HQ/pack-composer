# Work Packages: Explorer truth fixes

**Inputs**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [quickstart.md](quickstart.md)

One package, because each issue also changes `docs/architecture.md` and a file has one owner. It holds one commit for each issue and one for FR-007 and FR-008.

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | #24: forget the file with its field, and let a refused submission end following | WP01 | |
| T002 | #27: give the create page its own address | WP01 | |
| T003 | #28: call a list empty only when nothing is left | WP01 | |
| T004 | FR-007, FR-008: do not call unreadable activations or refused packs none | WP01 | |
| T005 | Red and green proof for each commit | WP01 | |

## Work Package WP01: Explorer truth fixes (Priority: P1)

**Prompt**: [tasks/WP01-explorer-truth-fixes.md](tasks/WP01-explorer-truth-fixes.md)
**Goal**: the form sends what it shows, every activation opens, and a list is empty only when it is (FR-001 to FR-008).
**Independent test**: the seven new spec files fail on the unfixed code for the reason they name, and pass with the fix.
**Dependencies**: none

T001 Forget the file with its field, and let a refused submission end following (WP01)
T002 Give the create page its own address (WP01)
T003 Call a list empty only when nothing is left (WP01)
T004 Do not call unreadable activations or refused packs none (WP01)
T005 Red and green proof for each commit (WP01)

**Risks**: a test that passes for the wrong reason; edits beside lines the open branches change.
