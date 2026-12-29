---
work_package_id: WP04
title: Ask again after a refusal
dependencies:
- WP03
requirement_refs:
- FR-010
- FR-011
planning_base_branch: claude/mission-reread-after-change
merge_target_branch: claude/mission-reread-after-change
branch_strategy: Planning artifacts for this mission were generated on claude/mission-reread-after-change. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-reread-after-change unless the human explicitly redirects the landing branch.
subtasks:
- T009
- T010
phase: Phase 1 - Fix
history:
- at: '2026-12-29T19:05:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: implementer-ivan
authoritative_surface: web-ui/src/app/features/charter/pages/
create_intent:
- web-ui/src/app/features/charter/pages/refused-section.spec.ts
execution_mode: code_change
owned_files:
- web-ui/src/app/features/charter/pages/refused-section.spec.ts
role: implementer
tags: []
task_type: implement
tracker_refs: []
---

# Work Package Prompt: WP04 - Ask again after a refusal

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show implementer-ivan` and `spec-kitty charter context --action implement --json`, and work by them.

## Objective

Give a refused section a button that reads it again. Read `spec.md` (story 5), `plan.md`, `charter-view-frame.ts` and `problem-view.ts`. The frame and its spec file belong to WP02 and are changed here after it.

## Branch Strategy

Work in the workspace that `spec-kitty agent action implement WP04` names. Planning base and merge target: `claude/mission-reread-after-change`.

## Subtasks

### T009 - Tests

- `organisms/charter-view-frame.spec.ts`: a refused section has the button "Read it again", outside the alert; pressing it asks once, and nothing is asked before; the reason and the button stay while it is read again, with the focus (red for the button).
- `pages/refused-section.spec.ts`: a pack's page that Charter refused shows the pack after the button is pressed (red).

### T010 - The change and its proof

In the frame, only the "refused" case. `docs/architecture.md`: one sentence. Red messages, breaks and counts go into `red-proof.md`.

## Rules

- Only `owned_files` change, the frame with its spec file, one sentence in `docs/architecture.md`, and `red-proof.md` in the mission's folder. Existing tests and the fixture adapter stay as they are.
- Follow the existing specs: Vitest globals, `TestBed`, plain sentence titles. Strict types, no `any`. No real waiting.
- No personal data, machine paths, issue numbers, AI model names or mission names in product or test files.
- `npx playwright install` is never run; Chromium is there already.

## Definition of Done

- One commit with code, tests and documentation, green by itself, with red proof. Whole suite, host tests and build pass, without a budget warning.

## Review guidance

- Does any caller of the frame lack a `(retry)` that reads again, here or on the open branches?
- How do "not retryable" and a delay of Charter read beside the button?
