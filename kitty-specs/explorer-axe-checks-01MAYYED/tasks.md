# Work Packages: Automated accessibility checks for the explorer

**Inputs**: `spec.md`, `plan.md`, `research.md`, `quickstart.md`

## Subtask Index

| ID | Description | WP | Parallel |
|---|---|---|---|
| T001 | Add the two development dependencies | WP01 | |
| T002 | Fixture bootstrap file and `fixture` configurations | WP01 | |
| T003 | Playwright configuration, type-check project, script, ignore line | WP01 | |
| T004 | The browser checks, shown red on today's interface | WP01 | |
| T005 | Repair the two errors, shown green | WP01 | |
| T006 | Prove: seeded faults, production output, unit runner, clean install | WP01 | |
| T007 | CI job | WP02 | [P] |
| T008 | Documentation | WP02 | [P] |
| T009 | Run the job's commands from a clean install | WP02 | |

## Work Package WP01: The check and the repairs (Priority: P1)

**Goal**: `npm run test:a11y` checks every page and tab in light and dark, and passes.
**Independent Test**: the command is red before the repairs with exactly the two known errors, and green after.
**Prompt**: `tasks/WP01-axe-checks-and-repairs.md`
**Requirement Refs**: FR-001, FR-002, FR-003, FR-004, FR-005, FR-006, FR-007, FR-008, FR-008a, FR-011, NFR-001, NFR-002, NFR-003, C-001, C-002, C-003, C-004, C-005, C-007

### Included Subtasks

T001 Add the two development dependencies (WP01)
T002 Fixture bootstrap file and `fixture` configurations (WP01)
T003 Playwright configuration, type-check project, script, ignore line (WP01)
T004 The browser checks, shown red on today's interface (WP01)
T005 Repair the two errors, shown green (WP01)
T006 Prove: seeded faults, production output, unit runner, clean install (WP01)

### Dependencies

- None.

## Work Package WP02: CI job and documentation (Priority: P1)

**Goal**: the check runs on every pull request and a contributor can find and run it.
**Independent Test**: the job's commands pass from a clean install; the workflow's permissions are unchanged.
**Prompt**: `tasks/WP02-ci-and-docs.md`
**Requirement Refs**: FR-009, FR-010, C-006, C-007

### Included Subtasks

T007 CI job (WP02)
T008 Documentation (WP02)
T009 Run the job's commands from a clean install (WP02)

### Dependencies

- Depends on WP01.
