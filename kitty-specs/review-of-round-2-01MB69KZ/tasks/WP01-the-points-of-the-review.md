---
work_package_id: WP01
title: The points of the review, each in its link
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- FR-004
- FR-005
- FR-006
- FR-007
- FR-008
- FR-009
- FR-010
- FR-011
planning_base_branch: claude/mission-round-2
merge_target_branch: claude/mission-round-2
branch_strategy: Planning artifacts for this mission were generated on claude/mission-round-2. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-round-2 unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
- T004
- T005
- T006
- T007
phase: Phase 1 - Fix
history:
- at: '2026-12-31T15:00:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: frontend-freddy
authoritative_surface: web-ui/src/app/features/charter/
create_intent:
- web-ui/e2e/violations-table.spec.ts
execution_mode: code_change
owned_files:
- README.md
- web-ui/README.md
- docs/architecture.md
- web-ui/e2e/**
- web-ui/libs/ui/tabs/**
- web-ui/src/app/features/charter/**
- web-ui/src/app/ui/**
role: implementer
tags: []
task_type: implement
tracker_refs: []
---

# Work Package Prompt: WP01 - The points of the review, each in its link

## Do This First: Load Agent Profile

Load `frontend-freddy` and work by it. Read `spec.md`, `plan.md`, `research.md`, `AGENTS.md`, `web-ui/AGENTS.md`, `docs/architecture.md` and the project charter.

## Objective

Make the changes of `plan.md`, each as a commit on `claude/round-2-<number>`, test first, with its lines in `docs/architecture.md`. Merge each link into the next one, and the last one into the mission's branch.

## Subtasks

### T001 to T006 - The points

As the table "Points by link" of `plan.md` says. For each: the test first, shown red on the link as it was, its message in `red-proof.md`; then the change; then the breaks for each join in `test-joins.md`.

For T004 check every case in which the rest of the page was read again until now: the change came before the refusal, between the refusal and the press, and between the new list and the rest; on an activation and on a pack; with a list that could be read only at a later try. The note is there each time. A choice not yet saved is kept, and saving it names the revision that was shown.

Added later to 77, because the checks failed on other machines: what measures waits for the fonts, and enlarged text also fits in a wider font. Red and green are in `red-proof.md`.

### T007 - Proof

After every link: build, web UI tests, host tests, browser and axe checks. Nothing is skipped.

## Rules

- Only merges and commits on top. Nothing that is pushed is changed.
- No test is skipped or weakened. A test goes only when another one fails on the same breaks. At most 75 go.
- Plain sentence titles, strict types, no `any`, no real waiting.
- No personal data, machine paths, issue numbers, AI model names or mission names in product or test files.
- `npx playwright install` is never run.

## Definition of Done

- Ten green links, each containing the one before it, and the record.

## Review guidance

- Take each product edit back alone: does a test fail for that reason?
- Is there an order of answers in which the page shows parts of two revisions and says nothing?
- Can the focus end on the body, or be taken from a place the person chose?
- Pick breaks that `test-joins.md` does not name. Does a test that went leave one uncaught?
