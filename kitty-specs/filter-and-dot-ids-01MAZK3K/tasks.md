# Work Packages: Filter agreement and ids with a dot

**Inputs**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [quickstart.md](quickstart.md)

One package, because both issues also change `docs/architecture.md` and a file has one owner. It holds one commit for each issue.

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | #31: keep the chosen state in the State filter | WP01 | |
| T002 | #32: answer page addresses with a dot with the page | WP01 | |
| T003 | Red and green proof for each commit, and both repairs seen in Chromium | WP01 | |

## Work Package WP01: Filter agreement and ids with a dot (Priority: P1)

**Prompt**: [tasks/WP01-filter-and-dot-ids.md](tasks/WP01-filter-and-dot-ids.md)
**Goal**: the State filter shows what the list asks for, and every page address loads (FR-001 to FR-005).
**Independent test**: the two new spec files fail on the unfixed code for the reason they name, and pass with the fix.
**Dependencies**: none

T001 Keep the chosen state in the State filter (WP01)
T002 Answer page addresses with a dot with the page (WP01)
T003 Red and green proof for each commit, and both repairs seen in Chromium (WP01)

**Risks**: a test that passes for the wrong reason; edits beside lines the open branches change; a selection that jsdom keeps and a browser drops.
