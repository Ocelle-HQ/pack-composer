---
work_package_id: WP01
title: Focus after asking again
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- FR-004
- FR-005
- FR-006
planning_base_branch: claude/mission-focus-after-retry
merge_target_branch: claude/mission-focus-after-retry
branch_strategy: Planning artifacts for this mission were generated on claude/mission-focus-after-retry. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-focus-after-retry unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
phase: Phase 1 - Fixes
history:
- at: '2026-12-29T19:50:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: implementer-ivan
authoritative_surface: web-ui/src/app/features/charter/
create_intent:
- web-ui/src/app/features/charter/organisms/charter-view-frame-focus.spec.ts
- web-ui/src/app/features/charter/organisms/focus-part.ts
- web-ui/src/app/features/charter/organisms/later-page.ts
- web-ui/src/app/features/charter/pages/connection-focus.spec.ts
- web-ui/src/app/features/charter/pages/later-page.spec.ts
- web-ui/src/app/features/charter/state/paged-list-again.spec.ts
execution_mode: code_change
owned_files:
- docs/architecture.md
- web-ui/src/app/features/charter/organisms/artifact-table.ts
- web-ui/src/app/features/charter/organisms/charter-view-frame-focus.spec.ts
- web-ui/src/app/features/charter/organisms/charter-view-frame.ts
- web-ui/src/app/features/charter/organisms/effective-table.ts
- web-ui/src/app/features/charter/organisms/focus-part.ts
- web-ui/src/app/features/charter/organisms/index.ts
- web-ui/src/app/features/charter/organisms/later-page.ts
- web-ui/src/app/features/charter/pages/activation.page.ts
- web-ui/src/app/features/charter/pages/connection-focus.spec.ts
- web-ui/src/app/features/charter/pages/later-page.spec.ts
- web-ui/src/app/features/charter/pages/pack.page.ts
- web-ui/src/app/features/charter/state/paged-list-again.spec.ts
- web-ui/src/app/features/charter/state/paged-list.ts
role: implementer
tags: []
task_type: implement
tracker_refs:
- '#62'
- '#63'
---

# Work Package Prompt: WP01 - Focus after asking again

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show implementer-ivan` and `spec-kitty charter context --action implement --json`, and work by them.

## Objective

Make both repairs as `plan.md` describes them, each in its own commit with its tests and its lines in `docs/architecture.md`. Read `spec.md`, `plan.md`, `research.md`, `AGENT.md`, `web-ui/AGENTS.md` and the files you own.

## Branch Strategy

Work in the workspace that `spec-kitty agent action implement WP01` names. Planning base and merge target: `claude/mission-focus-after-retry`.

## Subtasks

### T001 - Sections, FR-004 and FR-005

- `charter-view-frame.ts` and `focus-part.ts`. The new code stands at the end of the class, away from lines that open branches change.
- `charter-view-frame-focus.spec.ts`. Red: from unavailable and from refused, the focus goes to the section once that is ready, empty or loading, by name and with `preventScroll`; from one failure to the other it goes to the new button; focus in the content goes to the button or the section when the content goes, also when the page itself removes it. Guards: focus moved elsewhere, also while the answer is drawn, and focus dropped, stay; so does focus in content that stays.
- `pages/connection-focus.spec.ts`. Red: the same on a real page, from a link of the Connection page.

### T002 - Later pages, FR-001 to FR-003, FR-005 and FR-006

- `paged-list.ts`, `later-page.ts`, both tables, both pages, and `readAgainLabel` in the frame.
- `paged-list-again.spec.ts`. Red: the reason stays, marked as refreshing, until the answer is in. Guard: one request.
- `pages/later-page.spec.ts`, each case on both pages. Red: one button after a failure; reason, note and focus stay while it is asked for again; "Load more" stays at the first press; after a first press and after asking again, the focus is on the first new row, on "Load more" or after the list; it stays below the list when that is read anew, and goes to the button or the section when that read fails or the list is empty. Guards: focus moved elsewhere, also while the answer is drawn, and focus dropped, stay.

### T003 - Proof

For each commit: with only the new tests in place, run them and keep the failure messages in `red-proof.md`; every one that NFR-001 names must fail on the assertion it is about. List the tests that pass already as guards and prove each by a break of the fixed code. Then run the whole suite, the host tests and the build.

Chromium, axe and the merge with the open branches belong to the landing check.

## Rules

- Only `owned_files` change, and `red-proof.md` in the mission's folder. Existing specs and the fixture adapter stay as they are.
- Follow the existing specs: Vitest globals, `TestBed`, `FixtureCharterPort`, plain sentence titles. Strict types, no `any`. No real waiting.
- No personal data, machine paths, issue numbers, AI model names or mission names in product or test files.
- `npx playwright install` is never run.

## Definition of Done

- Two commits, in the order of the subtasks, each green by itself, with red proof. Whole suite, host tests and build pass, without a budget warning.

## Review guidance

- Revert each product edit alone: does a test fail for that reason?
- Can the focus end on the body, on a wrong row or on something out of the page, in any order of answers, re-reads and presses?
- Does either page look different from before when nothing fails, apart from the button that stays?
