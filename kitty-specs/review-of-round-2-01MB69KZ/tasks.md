# Work Packages: The review of the ten open changes

**Inputs**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md)

One package. Its commits stand on the links they belong to, and each link merges the one before it.

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | 71: focus helper, names that go, "Load more" unavailable while read, tests joined | WP01 | |
| T002 | 86 and 88: a pack's list is asked for in a size, tests joined | WP01 | |
| T003 | 89: the sentence about a pack is an input, tests joined | WP01 | |
| T004 | 93: one rule after a list starts over, one helper for the revision, tests joined | WP01 | |
| T005 | 90 and 91: focus helper and `hold()`, tests joined | WP01 | |
| T006 | 77: the violations are a table at every width | WP01 | |
| T007 | Breaks, whole suites and builds on every link, the record | WP01 | |

## Work Package WP01: The points of the review, each in its link (Priority: P1)

**Prompt**: [tasks/WP01-the-points-of-the-review.md](tasks/WP01-the-points-of-the-review.md)
**Goal**: every point of the review is settled in the change it belongs to, and no guarantee is lost (FR-001 to FR-011).
**Independent test**: the new tests fail on the links as they were, for the reasons they name; every link is green; every break in `test-joins.md` is caught.
**Dependencies**: none

T001 71: focus helper, names that go, "Load more" unavailable while read, tests joined (WP01)
T002 86 and 88: a pack's list is asked for in a size, tests joined (WP01)
T003 89: the sentence about a pack is an input, tests joined (WP01)
T004 93: one rule after a list starts over, one helper for the revision, tests joined (WP01)
T005 90 and 91: focus helper and `hold()`, tests joined (WP01)
T006 77: the violations are a table at every width (WP01)
T007 Breaks, whole suites and builds on every link, the record (WP01)

**Risks**: a case in which the rest of the page was read again and no note comes now; a focus that two places want; a joined test that no longer fails.
