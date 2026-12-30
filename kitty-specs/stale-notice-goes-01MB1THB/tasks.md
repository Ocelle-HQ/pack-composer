# Work Packages: The notice about an old state goes

**Inputs**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md)

One package with one commit.

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | The failing tests, shown red | WP01 | |
| T002 | The rule, the page and the document | WP01 | |
| T003 | Breaks, whole suites and the build | WP01 | |

## Work Package WP01: The notice goes when its request is met (Priority: P1)

**Prompt**: [tasks/WP01-the-notice-goes.md](tasks/WP01-the-notice-goes.md)
**Goal**: a stale notice goes once the activation has been read again, and only then (FR-001 to FR-004).
**Independent test**: `pages/stale-notice.spec.ts` fails on the unfixed code for the reasons it names, and passes with the fix.
**Dependencies**: none

T001 The failing tests, shown red (WP01)
T002 The rule, the page and the document (WP01)
T003 Breaks, whole suites and the build (WP01)

**Risks**: another notice is closed; the focus moves although it was elsewhere; an answer older than the refusal counts.
