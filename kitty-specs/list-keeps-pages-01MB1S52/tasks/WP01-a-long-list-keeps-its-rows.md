---
work_package_id: WP01
title: A long list keeps its rows
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- FR-004
planning_base_branch: claude/mission-list-keeps-pages
merge_target_branch: claude/mission-list-keeps-pages
branch_strategy: Planning artifacts for this mission were generated on claude/mission-list-keeps-pages. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-list-keeps-pages unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
phase: Phase 1 - Fixes
history:
- at: '2026-12-29T20:58:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: implementer-ivan
authoritative_surface: web-ui/src/app/features/charter/
create_intent:
- web-ui/src/app/features/charter/data-access/page-size.spec.ts
- web-ui/src/app/features/charter/pages/changed-row-stays.spec.ts
- web-ui/src/app/features/charter/state/paged-list-keeps-rows.spec.ts
execution_mode: code_change
owned_files:
- docs/architecture.md
- web-ui/src/app/features/charter/data-access/charter-http.adapter.ts
- web-ui/src/app/features/charter/data-access/charter-port.ts
- web-ui/src/app/features/charter/data-access/charter.models.ts
- web-ui/src/app/features/charter/data-access/page-size.spec.ts
- web-ui/src/app/features/charter/pages/changed-row-stays.spec.ts
- web-ui/src/app/features/charter/pages/later-page.spec.ts
- web-ui/src/app/features/charter/state/activation.state.ts
- web-ui/src/app/features/charter/state/paged-list-keeps-rows.spec.ts
- web-ui/src/app/features/charter/state/paged-list.ts
role: implementer
tags: []
task_type: implement
tracker_refs:
- '#72'
---

# Work Package Prompt: WP01 - A long list keeps its rows

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show implementer-ivan` and `spec-kitty charter context --action implement --json`, and work by them.

## Objective

Make the repair as `plan.md` describes it. Read `spec.md`, `plan.md`, `research.md`, `AGENT.md`, `web-ui/AGENTS.md` and the files you own.

## Branch Strategy

Work in the workspace that `spec-kitty agent action implement WP01` names. Planning base and merge target: `claude/mission-list-keeps-pages`.

## Subtasks

### T001 - Page size

- `EffectiveQuery.pageSize`, sent by the adapter only when given; the state hands it on; `load` of the shared list can take it. Nothing uses it yet.
- `page-size.spec.ts`: it is sent when named, and not otherwise.

### T002 - The list, FR-001 to FR-004

- `paged-list.ts` as in the plan, with its lines in `docs/architecture.md`.
- `paged-list-keeps-rows.spec.ts`. Red: as many rows at once; 200 at most and old rows until the last is in; a shorter answer than asked for; a later part unavailable, refused, and refused because of its cursor; a failed first part; a part that is unavailable first and refused then; read again meanwhile; two re-reads in a row. Guards: a list that became shorter; "Load more" pressed before and during; another choice.
- `changed-row-stays.spec.ts`, on the pages, against a stand-in that refuses old cursors as Charter does. Red: a change, two changes, a change during a re-read, "Read again", a filter, a part that fails, the focus when a refused part is asked for, a pack. Guard: another filter starts with one page.
- `later-page.spec.ts`, "keeps the focus below the list when that is read anew meanwhile": only the answers that the re-read now waits for are added. No assertion goes.

### T003 - Proof

With only the new tests in place on T001, keep the failure messages in `red-proof.md`. Prove each guard by a break of the fixed code. Then run the whole suite, the host tests and the build.

Chromium, axe and the merge with the open branches belong to the landing check.

## Rules

- Only `owned_files` change, and `red-proof.md` in the mission's folder. Other specs and the fixture adapter stay as they are.
- Follow the existing specs: Vitest globals, `TestBed`, `FixtureCharterPort`, plain sentence titles. Strict types, no `any`. No real waiting.
- No personal data, machine paths, issue numbers, AI model names or mission names in product or test files.
- `npx playwright install` is never run.

## Definition of Done

- Two commits, each green by itself, with red proof. Whole suite, host tests and build pass, without a budget warning.

## Review guidance

- Revert each part of the fix alone: does a test fail for that reason?
- Is there an order of answers, changes and presses that mixes old and new rows, forgets the length, or asks Charter without end?
- Do the focus rules of the parent still hold?
