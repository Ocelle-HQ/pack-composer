---
work_package_id: WP05
title: The presets say why they are not there
dependencies:
- WP04
requirement_refs:
- FR-012
planning_base_branch: claude/mission-reread-after-change
merge_target_branch: claude/mission-reread-after-change
branch_strategy: Planning artifacts for this mission were generated on claude/mission-reread-after-change. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-reread-after-change unless the human explicitly redirects the landing branch.
subtasks:
- T011
- T012
phase: Phase 1 - Fix
history:
- at: '2026-12-29T19:28:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: implementer-ivan
authoritative_surface: web-ui/src/app/features/charter/pages/
create_intent:
- web-ui/src/app/features/charter/pages/presets-without-packs.spec.ts
execution_mode: code_change
owned_files:
- web-ui/src/app/features/charter/pages/presets-without-packs.spec.ts
role: implementer
tags: []
task_type: implement
tracker_refs: []
---

# Work Package Prompt: WP05 - The presets say why they are not there

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show implementer-ivan` and `spec-kitty charter context --action implement --json`, and work by them.

## Objective

Show on the Presets tab why the packs of the activation could not be read, and read the packs from there. Read `spec.md` (story 6), `plan.md` and `state/activation.state.ts`.

## Branch Strategy

Work in the workspace that `spec-kitty agent action implement WP05` names. Planning base and merge target: `claude/mission-reread-after-change`.

## Subtasks

### T011 - Tests, `pages/presets-without-packs.spec.ts`

On the page of an activation whose packs are refused, and one whose packs are unavailable: the tab says why and asks for no presets; its button reads the packs once; once they are in, the presets are there (red).

### T012 - The change and its proof

`presets` shows what kept the packs from being read, and its `reload()` then reads the packs. `docs/architecture.md`: one sentence. Red messages, breaks and counts go into `red-proof.md`.

## Rules

- Only `owned_files` change, `presets` in `state/activation.state.ts` (held by WP03, changed here after it), one sentence in `docs/architecture.md`, and `red-proof.md` in the mission's folder. Existing tests and the fixture adapter stay as they are.
- Follow the existing specs: Vitest globals, `TestBed`, plain sentence titles. Strict types, no `any`. No real waiting.
- No personal data, machine paths, issue numbers, AI model names or mission names in product or test files.
- `npx playwright install` is never run; Chromium is there already.

## Definition of Done

- One commit with code, tests and documentation, green by itself, with red proof. Whole suite, host tests and build pass, without a budget warning.

## Review guidance

- Does the tab leave the failure once the packs can be read, also when "Read again" of the page or the Packs tab read them?
- Is anything read twice?
