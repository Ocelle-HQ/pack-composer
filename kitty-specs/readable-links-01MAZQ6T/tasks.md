# Work Packages: Only readable items are links

**Inputs**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [quickstart.md](quickstart.md)

One package: both places ignore the same part of Charter's answer. It makes three product commits, each green by itself: the items, the kinds of a pack, and the word the filters send.

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | Items of an activation: failing tests, then the list, the fixtures and the documentation | WP01 | |
| T002 | Kinds of a pack: failing tests, then the filter, the member and the fixtures | WP01 | |
| T004 | The word the filters send: failing tests, then both filters | WP01 | |
| T003 | Red and green proof, breaks for the guards | WP01 | |

## Work Package WP01: Follow the link when it is there (Priority: P1)

**Prompt**: [tasks/WP01-follow-the-link-when-it-is-there.md](tasks/WP01-follow-the-link-when-it-is-there.md)
**Goal**: a name is a link, and a kind is offered in a pack's filter, only when Charter's answer links what it leads to (FR-001 to FR-007).
**Independent test**: the three new spec files fail on the unfixed code for the reasons they name, and pass with the fix.
**Dependencies**: none

T001 Items of an activation: failing tests, then the list, the fixtures and the documentation (WP01)
T002 Kinds of a pack: failing tests, then the filter, the member and the fixtures (WP01)
T004 The word the filters send: failing tests, then both filters (WP01)
T003 Red and green proof, breaks for the guards (WP01)

**Risks**: a test that passes because the fixture changed and not the product; a readable item that loses its link; a fixture that breaks a spec of an open branch.
