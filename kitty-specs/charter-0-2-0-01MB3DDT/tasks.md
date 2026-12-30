# Work Packages: Work with Charter 0.2.0

**Inputs**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [research/inventory.md](research/inventory.md)

Two packages. WP01: the four repairs share the fixtures and the page of an item. It makes four product commits, each green by itself: the item's standing, the links, the completeness, the version. WP02, added after its review: the lifecycle of a mission type, in one commit of its own, and the five points of that review.

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | The item's standing: failing tests, then the adapter and the documentation | WP01 | |
| T002 | The links of the list: failing tests, then the list and the fixtures | WP01 | |
| T003 | Completeness: failing tests, then the body and the fixtures | WP01 | |
| T004 | The version: failing test, then the constant, README and the fixtures | WP01 | |
| T005 | Red and green proof, breaks for the guards | WP01 | |
| T006 | The lifecycle: failing test, then the two components | WP02 | |
| T007 | The five points of WP01's review | WP02 | |

## Work Package WP01: Follow what Charter 0.2.0 answers (Priority: P1)

**Prompt**: [tasks/WP01-follow-what-charter-answers.md](tasks/WP01-follow-what-charter-answers.md)
**Goal**: an item can be found, opened and read with Charter 0.2.0, and with rc.10 as before (FR-001 to FR-008).
**Independent test**: the new spec files fail on the unfixed code for the reasons they name, and pass with the fix.
**Dependencies**: none

T001 The item's standing: failing tests, then the adapter and the documentation (WP01)
T002 The links of the list: failing tests, then the list and the fixtures (WP01)
T003 Completeness: failing tests, then the body and the fixtures (WP01)
T004 The version: failing test, then the constant, README and the fixtures (WP01)
T005 Red and green proof, breaks for the guards (WP01)

**Risks**: an unanswered read taken for "not served"; a refusal about the item hidden by the second read; a test that passes because the fixture changed and not the product; a fixture that breaks a spec of an open branch.

## Work Package WP02: Show the lifecycle Charter answers (Priority: P1)

**Prompt**: [tasks/WP02-show-the-lifecycle.md](tasks/WP02-show-the-lifecycle.md)
**Goal**: a mission type's lifecycle stands under its heading, from the member the contract names (FR-009), and the tests hold what WP01's review found unheld.
**Independent test**: the new lifecycle test fails on the code WP01 left, for the reason it names.
**Dependencies**: WP01

T006 The lifecycle: failing test, then the two components (WP02)
T007 The five points of WP01's review (WP02)

**Risks**: test data of our own naming that hides the fault again; "names no lifecycle" lost where it is true.
