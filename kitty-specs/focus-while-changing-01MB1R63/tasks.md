# Work Packages: Focus while an activation is changed

**Inputs**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md)

One package with three product commits: buttons that hold the focus, the table that hands it on (#65), and the notice (#66).

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | Buttons that hold the focus, with their tests, red first | WP01 | |
| T002 | The table hands the focus on, with its tests, red first | WP01 | |
| T003 | The notice hands the focus on, with its tests, red first | WP01 | |
| T004 | Red and green proof in jsdom and in Chromium, breaks for each part | WP01 | |

## Work Package WP01: The focus stays while an activation is changed (Priority: P1)

**Prompt**: [tasks/WP01-the-focus-stays.md](tasks/WP01-the-focus-stays.md)
**Goal**: changing an activation never loses the person's place on the page (FR-001 to FR-007).
**Independent test**: the new spec files and the browser check fail on the unfixed code for the reasons they name, and pass with the fix.
**Dependencies**: none

T001 Buttons that hold the focus, with their tests, red first (WP01)
T002 The table hands the focus on, with its tests, red first (WP01)
T003 The notice hands the focus on, with its tests, red first (WP01)
T004 Red and green proof in jsdom and in Chromium, breaks for each part (WP01)

**Risks**: a press that is let through; a button that stays unavailable; a focus that moves twice or away from where the person went.
