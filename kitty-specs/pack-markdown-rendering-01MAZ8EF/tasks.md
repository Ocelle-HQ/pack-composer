# Work Packages: Pack Markdown: no classes from pack text, visible task state and image descriptions

**Inputs**: spec.md, plan.md, research.md. Tests are required, red first.

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | Tests for classes from pack text, imitation and leaks | WP01 | |
| T002 | Pin the HTML written for ordinary Markdown | WP01 | |
| T003 | Mark the renderer's classes and drop all others | WP01 | |
| T004 | State the rule in the architecture document | WP01 | |
| T005 | Tests for tasks, images and missing text | WP02 | |
| T006 | Render task state and image descriptions as text | WP02 | |
| T007 | Answer missing text with nothing; document | WP02 | |

## Work Package WP01: No class from pack text (Priority: P1)

**Goal**: No class written in pack text reaches the page; the renderer's own stay as they are. Closes #25.
**Independent test**: pack text with `class` in every position, parsed and searched for classes the application did not write.
**Prompt**: `tasks/WP01-no-class-from-pack-text.md`
**Requirement Refs**: FR-001, FR-002, FR-003

T001 Tests for classes from pack text, imitation and leaks (WP01)
T002 Pin the HTML written for ordinary Markdown (WP01)
T003 Mark the renderer's classes and drop all others (WP01)
T004 State the rule in the architecture document (WP01)

**Dependencies**: none
**Risks**: a mark left in the output; the fallback written without a mark.

## Work Package WP02: Task state and image descriptions as text (Priority: P2)

**Goal**: Tasks read "Done:" or "Not done:", an image shows its description, missing text gives nothing. Closes #26.
**Independent test**: a task list and an image, read as plain text.
**Prompt**: `tasks/WP02-task-state-and-image-descriptions.md`
**Requirement Refs**: FR-004, FR-005, FR-006, FR-007, FR-008

T005 Tests for tasks, images and missing text (WP02)
T006 Render task state and image descriptions as text (WP02)
T007 Answer missing text with nothing; document (WP02)

**Dependencies**: Depends on WP01 (same file).
**Risks**: description text that is not escaped, or escaped twice.
