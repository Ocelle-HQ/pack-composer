---
work_package_id: WP01
title: The dialog fits
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- FR-004
- FR-005
- NFR-001
- NFR-002
- C-001
- C-002
planning_base_branch: claude/mission-dialog-fits
merge_target_branch: claude/mission-dialog-fits
branch_strategy: Planning artifacts for this mission were generated on claude/mission-dialog-fits. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-dialog-fits unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
history:
- at: '2026-12-29T20:00:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: frontend-freddy
authoritative_surface: web-ui/
create_intent:
- web-ui/e2e/confirm-dialog.spec.ts
execution_mode: code_change
owned_files:
- web-ui/src/app/ui/confirm-dialog.ts
- web-ui/e2e/confirm-dialog.spec.ts
- docs/architecture.md
role: implementer
tags: []
tracker_refs:
- '#64'
---

# Work Package Prompt: WP01 - The dialog fits

## Do This First: Load Agent Profile

Load the assigned profile (`frontend-freddy`) with `/spk-charter-profile-load` (or `spec-kitty agent profile show frontend-freddy`). Then read `AGENT.md`, `web-ui/AGENTS.md`, and this mission's `spec.md`, `plan.md` and `research.md`.

## Objective

The question before an activation is deleted can be read and answered at any window and text size. Where it fits, nothing changes.

## Subtasks

### T001 - Browser checks, red first

`web-ui/e2e/confirm-dialog.spec.ts`, against the fixture build, in both themes:

- 320 x 500, 320 x 300 and 640 x 200 with text at 200%: the dialog is inside the window; the title is on screen when it opens; wheel, touch and arrow keys bring both buttons on screen; the exact round of Tab and of Shift+Tab, each button wholly on screen; Enter on Cancel closes it and returns the focus.
- An id of 40 characters at 320 px, 100% and 200%: nothing is wider than the dialog, and the title is not cut.
- A button with the focus stays on screen when the window shrinks and when the text grows.
- Where it fits: no scroll bar, focus on Cancel, Escape as before.
- axe with the dialog open, small and large.

Show them red on the unfixed code for the right reason.

### T002 - The repair

In `web-ui/src/app/ui/confirm-dialog.ts` only, as in `plan.md`. Nothing in `libs/ui`.

### T003 - Pictures

Before and after at 320 x 500 with text at 200%, device scale factor 2, light and dark, in `design/`. Look at them. Compare the open dialog at the sizes of SC-003: no difference but the trace at the lower corners. By hand: the browser's own text size at 32 px.

## Definition of Done

`npm test` in `host`, `npm run build` and `npm test -- --watch=false` in `web-ui` pass without a budget warning; `npm run test:a11y` passes. No model names, personal details or machine paths.
