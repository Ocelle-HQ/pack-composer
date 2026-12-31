# Work Packages: Focus after asking again

**Inputs**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [quickstart.md](quickstart.md)

One package, because both repairs change the frame and `docs/architecture.md`, and a file has one owner. It holds one commit for each.

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | Sections: the focus of the button goes to the section | WP01 | |
| T002 | Later pages: one button that stays, and the focus on the first new row | WP01 | |
| T003 | Red and green proof for each commit | WP01 | |

## Work Package WP01: Focus after asking again (Priority: P1)

**Prompt**: [tasks/WP01-focus-after-asking-again.md](tasks/WP01-focus-after-asking-again.md)
**Goal**: asking again, and asking for more, loses neither the focus nor the reason (FR-001 to FR-006).
**Independent test**: the new spec files fail on the unfixed code for the reason they name, and pass with the fix.
**Dependencies**: none

T001 Sections: the focus of the button goes to the section (WP01)
T002 Later pages: one button that stays, and the focus on the first new row (WP01)
T003 Red and green proof for each commit (WP01)

**Risks**: every section stands in the frame; focus that jsdom keeps and a browser drops; edits beside lines the open branches change.
