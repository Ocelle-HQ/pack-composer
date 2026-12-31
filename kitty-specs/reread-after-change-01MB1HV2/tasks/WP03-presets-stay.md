---
work_package_id: WP03
title: The presets stay while they are read again
dependencies:
- WP02
requirement_refs:
- FR-009
planning_base_branch: claude/mission-reread-after-change
merge_target_branch: claude/mission-reread-after-change
branch_strategy: Planning artifacts for this mission were generated on claude/mission-reread-after-change. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-reread-after-change unless the human explicitly redirects the landing branch.
subtasks:
- T007
- T008
phase: Phase 1 - Fix
history:
- at: '2026-12-29T19:05:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: implementer-ivan
authoritative_surface: web-ui/src/app/features/charter/state/
create_intent:
- web-ui/src/app/features/charter/state/presets-reread.spec.ts
execution_mode: code_change
owned_files:
- web-ui/src/app/features/charter/state/activation.state.ts
- web-ui/src/app/features/charter/state/presets-reread.spec.ts
role: implementer
tags: []
task_type: implement
tracker_refs: []
---

# Work Package Prompt: WP03 - The presets stay while they are read again

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show implementer-ivan` and `spec-kitty charter context --action implement --json`, and work by them.

## Objective

Keep the presets of an activation on screen while the same packs are read again, and read them once. Read `spec.md` (story 4), `plan.md` and `activation.state.ts`.

## Branch Strategy

Work in the workspace that `spec-kitty agent action implement WP03` names. Planning base and merge target: `claude/mission-reread-after-change`.

## Subtasks

### T007 - Tests, `state/presets-reread.spec.ts`

With presets held back: after `reloadAll()` the presets stay, refreshing, and are read once per pack (red). When the packs have become others, their presets are read from loading (guard).

### T008 - The change and its proof

In `activation.state.ts` only the params of `presets`: the pack ids as a computed value with `equal`. Red messages, a break of the guard and the counts go into `red-proof.md`. The document says the right thing already.

## Rules

- Only `owned_files` change, and `red-proof.md` in the mission's folder. Existing tests and the fixture adapter stay as they are.
- Follow the existing specs: Vitest globals, `TestBed`, plain sentence titles. Strict types, no `any`. No real waiting.
- No personal data, machine paths, issue numbers, AI model names or mission names in product or test files.
- `npx playwright install` is never run; Chromium is there already.

## Definition of Done

- One commit with code, tests and documentation, green by itself, with red proof. Whole suite, host tests and build pass, without a budget warning.

## Review guidance

- Are the presets still read again after a change of the activation that keeps its packs?
- Is anything else in the file touched?
