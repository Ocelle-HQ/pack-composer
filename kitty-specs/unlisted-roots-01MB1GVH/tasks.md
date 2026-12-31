# Work Packages: Every stored root has a box

**Inputs**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [quickstart.md](quickstart.md)

One package with three product commits, each green by itself: the boxes (#46), "Read again" (#47), and the choice that outlasts a failed read (#52).

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | A box for every stored root: failing tests, then the chooser, the page and the documentation | WP01 | |
| T002 | "Read again" reads the offering and keeps an unsaved choice: failing tests, then the state, the page, the chooser and the documentation | WP01 | |
| T003 | Red and green proof, breaks for the guards | WP01 | |
| T004 | An unsaved choice outlasts a failed read of the activation: failing tests, then the state, the page and the documentation | WP01 | |

## Work Package WP01: The boxes are the choice (Priority: P1)

**Prompt**: [tasks/WP01-the-boxes-are-the-choice.md](tasks/WP01-the-boxes-are-the-choice.md)
**Goal**: what is ticked, counted and sent is one thing, whatever the offering lists, also after "Read again" (FR-001 to FR-009).
**Independent test**: the three new spec files fail on the unfixed code for the reasons they name, and pass with the fix.
**Dependencies**: none

T001 A box for every stored root: failing tests, then the chooser, the page and the documentation (WP01)
T002 "Read again" reads the offering and keeps an unsaved choice: failing tests, then the state, the page, the chooser and the documentation (WP01)
T003 Red and green proof, breaks for the guards (WP01)
T004 An unsaved choice outlasts a failed read of the activation: failing tests, then the state, the page and the documentation (WP01)

**Risks**: a stored root dropped by a save; a choice lost by a new read; a message that appears after an ordinary save.
