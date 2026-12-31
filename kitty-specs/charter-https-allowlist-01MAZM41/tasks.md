# Work Packages: Charter's https allowlist for registering from the Open Packs index

**Inputs**: spec.md, plan.md, research/evidence.md.

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | Write the paragraph with hosts, command, reason and versions | WP01 | |
| T002 | Follow the README's commands and register two packs | WP01 | |
| T003 | Try the merges with the open branches | WP01 | |

## Work Package WP01: README names the hosts (Priority: P1)

**Goal**: A person can copy one command and register from the index, and knows why it has two hosts. Closes #17.
**Independent test**: the README's commands in order, unchanged, then `foundation` and `testing` on the Register page.
**Prompt**: `tasks/WP01-readme-names-the-hosts.md`
**Requirement Refs**: FR-001, FR-002, FR-003, FR-004

T001 Write the paragraph with hosts, command, reason and versions (WP01)
T002 Follow the README's commands and register two packs (WP01)
T003 Try the merges with the open branches (WP01)

**Dependencies**: none
**Risks**: a conflict with pull request 21 (`claude/18-registration-display`) or 22 (`claude/15-axe-checks`), which also change the README; a reader who combines versions that do not fit.
