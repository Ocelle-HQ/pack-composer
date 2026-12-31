# Work Packages: The answer to a change stays with its activation

**Inputs**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md)

One package with two product commits: the page of an activation (#58) and creating one (#59).

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | Failing tests, shown red on the unfixed code | WP01 | |
| T002 | The state, the pages and the document | WP01 | |
| T003 | Red and green proof, breaks for the guards | WP01 | |

## Work Package WP01: An answer belongs to its activation (Priority: P1)

**Prompt**: [tasks/WP01-an-answer-belongs-to-its-activation.md](tasks/WP01-an-answer-belongs-to-its-activation.md)
**Goal**: an answer that comes late is told on the page of its own activation only, and leads nobody away (FR-001 to FR-007).
**Independent test**: the new spec files fail on the unfixed code for the reasons they name, and pass with the fix.
**Dependencies**: none

T001 Failing tests, shown red on the unfixed code (WP01)
T002 The state, the pages and the document (WP01)
T003 Red and green proof, breaks for the guards (WP01)

**Risks**: an answer lost; a second change of the same activation sent while the first is awaited; a test that passes for another reason.
