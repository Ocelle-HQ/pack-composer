---
work_package_id: WP01
title: A list that lost its place starts over
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- FR-004
- FR-005
planning_base_branch: claude/mission-load-more-after-change
merge_target_branch: claude/mission-load-more-after-change
branch_strategy: Planning artifacts for this mission were generated on claude/mission-load-more-after-change. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-load-more-after-change unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
phase: Phase 1 - Fix
history:
- at: '2026-12-29T21:10:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: implementer-ivan
authoritative_surface: web-ui/src/app/features/charter/
create_intent:
- web-ui/src/app/features/charter/pages/list-starts-over.spec.ts
- web-ui/src/app/features/charter/state/paged-list-starts-over.spec.ts
execution_mode: code_change
owned_files:
- docs/architecture.md
- web-ui/src/app/features/charter/organisms/later-page.ts
- web-ui/src/app/features/charter/pages/activation.page.ts
- web-ui/src/app/features/charter/pages/changed-row-stays.spec.ts
- web-ui/src/app/features/charter/pages/later-page.spec.ts
- web-ui/src/app/features/charter/pages/list-starts-over.spec.ts
- web-ui/src/app/features/charter/pages/pack.page.ts
- web-ui/src/app/features/charter/state/activation.state.ts
- web-ui/src/app/features/charter/state/paged-list-again.spec.ts
- web-ui/src/app/features/charter/state/paged-list-keeps-rows.spec.ts
- web-ui/src/app/features/charter/state/paged-list-starts-over.spec.ts
- web-ui/src/app/features/charter/state/paged-list.ts
role: implementer
tags: []
task_type: implement
tracker_refs:
- '#74'
---

# Work Package Prompt: WP01 - A list that lost its place starts over

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show implementer-ivan` and `spec-kitty charter context --action implement --json`, and work by them.

## Objective

Make the repair as `plan.md` describes it, in one commit with its tests and its lines in `docs/architecture.md`. Read `spec.md`, `plan.md`, `research.md`, `AGENT.md`, `web-ui/AGENTS.md` and the files you own.

## Branch Strategy

Work in the workspace that `spec-kitty agent action implement WP01` names. Planning base and merge target: `claude/mission-load-more-after-change`.

## Subtasks

### T001 - The list, FR-002 to FR-004

- `paged-list.ts`: `startsOver`, the new start in `loadMore()`, one page more, `startedOver`; `inPart` goes.
- `paged-list-starts-over.spec.ts`. Red: after a 400 without a code the next press asks for the start, for the rows shown and one page more; old rows, reason and mark stay until all is in; then only new rows, and the first of the added ones is known; a list refused twice does not grow twice; a list that pages without a size does the same page by page. its owner is told once the new rows are in, also when the first try failed. Guards: 400 with a code, 401, 404, 500 and unavailable ask for the same place, also half-way; nothing is asked without a press; another filter drops all of it.

### T002 - The page, FR-001 and FR-005

- `later-page.ts`, both pages, `activation.state.ts`.
- `pages/list-starts-over.spec.ts`, on both pages. Red: Charter's refusal, the sentence and the one button; refusal and button stay while it is read; the sentence is announced at each refusal; the focus is on the button and then on the first added row. On an activation: the possible reason is named, and revision, counts and document are read again once the rows are in, and left alone until then. On a pack: no word of a change. Guard: after another refusal there is no such sentence and the button says "Load more".
- `later-page.spec.ts`, `paged-list-again.spec.ts`: the example of a refusal becomes one that leaves the place as it was. Assertions stay. `research.md` lists them.

### T003 - Proof

With only the new tests in place, run them and keep the failure messages in `red-proof.md`; every one that NFR-001 names must fail on the assertion it is about. List the tests that pass already as guards and prove each by a break of the fixed code. Then run the whole suite, the host tests and the build.

Chromium, axe and the merge with the open branches belong to the landing check.

## Rules

- Only `owned_files` change, and `red-proof.md` in the mission's folder.
- Follow the existing specs: Vitest globals, `TestBed`, `FixtureCharterPort`, plain sentence titles. Strict types, no `any`. No real waiting.
- No personal data, machine paths, issue numbers, AI model names or mission names in product or test files.
- `npx playwright install` is never run.

## Definition of Done

- One commit, green by itself, with red proof. Whole suite, host tests and build pass, without a budget warning.

## Review guidance

- Revert each product edit alone: does a test fail for that reason?
- Can a refused place be sent again, in any order of answers, re-reads, presses and filters?
- Can the list grow or ask without a press?
- Is every changed expectation one that is meant to change?
