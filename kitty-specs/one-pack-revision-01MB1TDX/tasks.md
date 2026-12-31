# Work Packages: One revision in the list of a pack

**Inputs**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [quickstart.md](quickstart.md)

One package with two commits: the fingerprint on a result first, so that the tests of the repair compile and fail for their own reason without it.

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | A read hands on the fingerprint that Charter sent | WP01 | |
| T002 | A later page of a pack's list is held to the revision | WP01 | |
| T003 | Red and green proof | WP01 | |

## Work Package WP01: One revision in the list of a pack (Priority: P1)

**Prompt**: [tasks/WP01-one-revision-in-the-list-of-a-pack.md](tasks/WP01-one-revision-in-the-list-of-a-pack.md)
**Goal**: no list of a pack holds rows of two revisions, and the page says when it cannot go on (FR-001 to FR-005).
**Independent test**: the new spec files fail on the unfixed code for the reason they name, and pass with the fix.
**Dependencies**: none

T001 A read hands on the fingerprint that Charter sent (WP01)
T002 A later page of a pack's list is held to the revision (WP01)
T003 Red and green proof (WP01)

**Risks**: lines next to those of `claude/explorer-fixes`; stand-ins of open branches that send no fingerprint.
