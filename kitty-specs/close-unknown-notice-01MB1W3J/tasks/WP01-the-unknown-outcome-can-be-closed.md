---
work_package_id: WP01
title: The unknown outcome can be closed
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
planning_base_branch: claude/mission-close-unknown-notice
merge_target_branch: claude/mission-close-unknown-notice
branch_strategy: Planning artifacts for this mission were generated on claude/mission-close-unknown-notice. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-close-unknown-notice unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
phase: Phase 1 - Fix
history:
- at: '2026-12-29T21:45:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: frontend-freddy
authoritative_surface: web-ui/src/app/features/charter/
create_intent: []
execution_mode: code_change
owned_files:
- docs/architecture.md
- web-ui/src/app/features/charter/organisms/write-outcome.ts
- web-ui/src/app/features/charter/pages/delete-unreadable.spec.ts
- web-ui/src/app/features/charter/pages/focus-while-changing.spec.ts
role: implementer
tags: []
task_type: implement
tracker_refs: []
---

# Work Package Prompt: WP01 - The unknown outcome can be closed

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show frontend-freddy` and `spec-kitty charter context --action implement --json`, and work by them.

## Objective

Make the change as `plan.md` describes it, in one commit with its tests and its line in `docs/architecture.md`.

## Subtasks

### T001 - The failing tests

The three tests of `plan.md`. Run them on the unfixed code and keep the messages in `red-proof.md`.

### T002 - The change

The button in the case `unavailable`, below the message and outside the alert. In `docs/architecture.md`: each notice can be closed, and none but the stale one goes by reading.

### T003 - Proof

Break the change in each way that matters and name the tests that fail. Then the whole suite, the host tests and the build. In Chromium, against the real host with a stand-in for Charter that is stopped and started: the steps of the report, the keyboard, 320 pixels, text at 200%, axe; pictures before and after, light and dark, in `design/`.

## Rules

- Only `owned_files` change, and the mission's folder. No existing test is removed or weakened.
- Plain sentence titles, strict types, no `any`, no real waiting.
- No personal data, machine paths, issue numbers, AI model names or mission names in product or test files.
- `npx playwright install` is never run.

## Definition of Done

- One commit, green, with red proof. Whole suite, host tests and build pass, without a budget warning.

## Review guidance

- Take the button away again: do the new tests fail for that reason?
- Can the notice go without a press? Does the focus end on the body?
- Is the button the one of the other notices, in word, look and place?
