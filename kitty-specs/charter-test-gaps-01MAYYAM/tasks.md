# Work Packages: Charter test gaps

**Inputs**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [quickstart.md](quickstart.md)

The packages run one after the other in one checkout. Mutations are run only on private copies, by `mutation/mutate.py`.

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | Paged list spec, and later pages on the pages | WP01 | [P] |
| T002 | Pack chooser spec | WP01 | [P] |
| T003 | Registration form spec | WP01 | [P] |
| T004 | Registration following spec | WP01 | [P] |
| T005 | New activation spec | WP01 | [P] |
| T006 | Delete spec | WP01 | [P] |
| T007 | Mutation list and proof for WP01 | WP01 | |
| T008 | Rewrite the Markdown structure and text tests | WP02 | |
| T009 | Rewrite and extend the Markdown safety tests | WP02 | |
| T010 | Assertion map, mutation list and proof for WP02 | WP02 | |

## Work Package WP01: Charter behaviour specs (Priority: P1)

**Prompt**: [tasks/WP01-charter-behaviour-specs.md](tasks/WP01-charter-behaviour-specs.md)
**Goal**: seven new spec files protect FR-001 to FR-010.
**Independent test**: `mutate.py` reports 0 problems on this package's list.
**Dependencies**: none

T001 Paged list spec (WP01)
T002 Pack chooser spec (WP01)
T003 Registration form spec (WP01)
T004 Registration following spec (WP01)
T005 New activation spec (WP01)
T006 Delete spec (WP01)
T007 Mutation list and proof for WP01 (WP01)

**Risks**: tests that pass for the wrong reason; overlap with the sibling mission.

## Work Package WP02: Markdown behaviour and safety (Priority: P2)

**Prompt**: [tasks/WP02-markdown-behaviour-and-safety.md](tasks/WP02-markdown-behaviour-and-safety.md)
**Goal**: the Markdown spec checks structure, text and safety; no styling name is pinned (FR-011, FR-012).
**Independent test**: `mutate.py` reports 0 problems, and restyling mutations break nothing.
**Dependencies**: none

T008 Rewrite the Markdown structure and text tests (WP02)
T009 Rewrite and extend the Markdown safety tests (WP02)
T010 Assertion map, mutation list and proof for WP02 (WP02)

**Risks**: lost coverage; pinning behaviour the requirements do not name.
