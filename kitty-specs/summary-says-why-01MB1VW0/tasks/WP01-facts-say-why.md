---
work_package_id: WP01
title: The facts say why
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- FR-004
- FR-005
- FR-006
planning_base_branch: claude/mission-summary-says-why
merge_target_branch: claude/mission-summary-says-why
branch_strategy: Planning artifacts for this mission were generated on claude/mission-summary-says-why. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-summary-says-why unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
phase: Phase 1 - Fix
history:
- at: '2026-12-29T21:50:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: implementer-ivan
authoritative_surface: web-ui/src/app/features/charter/
create_intent:
- web-ui/src/app/features/charter/pages/activation-facts.spec.ts
execution_mode: code_change
owned_files:
- docs/architecture.md
- web-ui/src/app/features/charter/pages/activation-facts.spec.ts
- web-ui/src/app/features/charter/pages/activation.page.ts
- web-ui/src/app/features/charter/state/activation.state.ts
- web-ui/src/app/features/charter/state/charter-view.ts
role: implementer
tags: []
task_type: implement
tracker_refs:
- '#84'
---

# Work Package Prompt: WP01 - The facts say why

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show implementer-ivan` and `spec-kitty charter context --action implement --json`, and work by them.

## Objective

Make the change as `plan.md` describes it, in one commit with its tests and its lines in `docs/architecture.md`. Read `spec.md`, `plan.md`, `research.md`, `AGENT.md`, `web-ui/AGENTS.md` and the files you own.

## Branch Strategy

Work in the workspace that `spec-kitty agent action implement WP01` names. Planning base and merge target: `claude/mission-summary-says-why`.

## Subtasks

### T001 - The failing tests

`pages/activation-facts.spec.ts`, on the whole page, with a port that fails only the read without a query.

- Red: refused and unavailable, on opening and after "Read again": heading, reason and button stand at the top, and the list below stays; the button reads only the facts, once; reason, button and focus stay meanwhile, and the focus is then on the facts; "Loading" the first time; when the activation failed for the same reason, the top points to the Document section without reason and button; when it failed for another, both are said; the focus is not lost when the button goes for that reason.
- Red too: two refusals that differ in nothing that is shown are the same reason, two that differ in Charter's detail are not; when the activation is answered last, the reason does not come and go; facts that are there stay, counts too, until both are answered, also when the activation never was, with the note once their own read has failed; when all failed and the activation is answered first, the top no longer points to the Document section; a new reason takes the place of an old one at once; never the facts of another activation.
- Guards: while facts that are there are read again, the top does not change by a letter; no note at the top when only the Document section is read again.

### T002 - The change

The parts that `plan.md` names, and `docs/architecture.md` under "Reading again".

### T003 - Proof

With only the new tests in place, run them and keep the failure messages in `red-proof.md`; every one that NFR-001 names must fail on the assertion it is about. Prove each guard by a break. Then run the whole suite, the host tests and the build.

Chromium, axe, the pictures and the merge with the open branches belong to the landing check.

## Rules

- Only `owned_files` change, and `red-proof.md` in the mission's folder. Existing specs and the fixture adapter stay as they are.
- Follow the existing specs: Vitest globals, `TestBed`, `FixtureCharterPort`, plain sentence titles. Strict types, no `any`. No real waiting.
- No personal data, machine paths, issue numbers, AI model names or mission names in product or test files.
- `npx playwright install` is never run.

## Definition of Done

- One commit, green by itself, with red proof. Whole suite, host tests and build pass, without a budget warning.

## Review guidance

- Revert each product edit alone: does a test fail for that reason?
- Is there an order of answers and presses in which the facts are missing without a word, or the same reason stands at the top and in the Document section?
- Does the page look different from before when nothing fails?
