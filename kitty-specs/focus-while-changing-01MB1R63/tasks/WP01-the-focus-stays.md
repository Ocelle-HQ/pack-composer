---
work_package_id: WP01
title: The focus stays while an activation is changed
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- FR-004
- FR-005
- FR-006
- FR-007
planning_base_branch: claude/mission-focus-while-changing
merge_target_branch: claude/mission-focus-while-changing
branch_strategy: Planning artifacts for this mission were generated on claude/mission-focus-while-changing. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-focus-while-changing unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
- T004
phase: Phase 1 - Fix
history:
- at: '2026-12-29T20:40:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: frontend-freddy
authoritative_surface: web-ui/src/app/
create_intent:
- web-ui/src/app/features/charter/pages/focus-while-changing.spec.ts
- web-ui/src/app/ui/hold-focus.spec.ts
- web-ui/src/app/ui/hold-focus.ts
execution_mode: code_change
owned_files:
- docs/architecture.md
- web-ui/src/app/features/charter/organisms/effective-table.ts
- web-ui/src/app/features/charter/organisms/pack-chooser.ts
- web-ui/src/app/features/charter/organisms/preset-apply.ts
- web-ui/src/app/features/charter/pages/activation.page.ts
- web-ui/src/app/features/charter/pages/focus-while-changing.spec.ts
- web-ui/src/app/features/charter/state/activation.state.ts
- web-ui/src/app/ui/hold-focus.spec.ts
- web-ui/src/app/ui/hold-focus.ts
- web-ui/src/app/ui/index.ts
role: implementer
tags: []
task_type: implement
tracker_refs:
- '#65'
- '#66'
---

# Work Package Prompt: WP01 - The focus stays while an activation is changed

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show frontend-freddy` and `spec-kitty charter context --action implement --json`, and work by them.

## Objective

Three product commits, each with its tests and its lines in `docs/architecture.md`. Read `spec.md`, `plan.md`, `research.md`, `AGENT.md`, `web-ui/AGENTS.md` and the files you own.

## Subtasks

### T001 - Buttons that hold the focus

`ui/hold-focus.ts`, used by the table, the presets, the pack chooser and "Delete". In the table, one button for Exclude and Reactivate and one for Select and Unselect.

`ui/hold-focus.spec.ts`, on a small host component: with the focus the button is `aria-disabled` and not `disabled`; without it the reverse; it emits only while available; a repeated Enter is refused, a single one is not; the space bar is refused while it is unavailable; the focus that goes to a dialog or to another window is waited for, the focus that goes elsewhere is not.

`pages/focus-while-changing.spec.ts`, on both pages with the fixture port and the answer held back: every button of the brief says that it is unavailable, keeps the focus and sends nothing more; after each kind of answer it can be pressed again; Exclude and Reactivate, Select and Unselect turn round in place; nothing can be sent before the activation is read again; "Save packs" stays when there is nothing left to save; "Delete" opens no second confirmation.

jsdom does not drop the focus of a disabled button. Ask for `aria-disabled` and for not `disabled`, which is what the browser goes by.

### T002 - The table hands the focus on

Red: the row leaves the list; the last row; the buttons go and the row stays. By where the focus is, how often it moved, and that no button of another artefact has it. Guards: focus moved elsewhere stays; a list that is empty leaves the focus to the section.

### T003 - The notice

Red: "Dismiss" after a done and a refused change and "Read it again" after a stale revision: the focus is on the chosen tab. Guard: focus elsewhere stays.

### T004 - Proof

`red-proof.md` in the mission's folder: each test, red on what, and the message; each part of the repair broken alone. `research/browser-checks.patch`: the check in Chromium, red on the unfixed code and green on the repaired one, in both themes. Whole web suite, host tests and build at each commit.

Commits: `fix(web-ui): keep the focus on a button while Charter is asked`, `fix(web-ui): keep the focus in the list when a row leaves it` and `fix(web-ui): keep the focus when the notice of a change is closed`.

## Rules

- Only `owned_files` change, and the proof in the mission's folder. Existing specs stay as they are.
- Strict types, no `any`.
- No personal data, machine paths, AI model names or mission names in product or test files or in commit messages.
- Never run `playwright install`.

## Definition of Done

- Three product commits, each green by itself, with red proof. Whole suite, host tests and build pass, without a budget warning.

## Review guidance

- Can a press reach Charter while it is asked, or change another artefact than the person meant?
- Can a button stay unavailable for good, or the focus end on the body?
- Break each part alone: does a test fail for that reason?
