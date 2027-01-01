# Work Packages: An activation says why its facts are missing

**Inputs**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [quickstart.md](quickstart.md)

One package and one product commit: the change is one view in one place.

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | The failing tests | WP01 | |
| T002 | The facts at the top as a view, with the documentation | WP01 | |
| T003 | Red and green proof | WP01 | |

## Work Package WP01: The facts say why (Priority: P1)

**Prompt**: [tasks/WP01-facts-say-why.md](tasks/WP01-facts-say-why.md)
**Goal**: the facts at the top of an activation are there, or the page says why not (FR-001 to FR-006).
**Independent test**: the new spec file fails on the unfixed code for the reason it names, and passes with the fix.
**Dependencies**: none

T001 The failing tests (WP01)
T002 The facts at the top as a view, with the documentation (WP01)
T003 Red and green proof (WP01)

**Risks**: lines next to those that four open branches change.
