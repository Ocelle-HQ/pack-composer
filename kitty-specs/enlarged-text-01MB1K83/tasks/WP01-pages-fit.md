---
work_package_id: WP01
title: Pages fit with enlarged text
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
- C-003
planning_base_branch: claude/mission-enlarged-text
merge_target_branch: claude/mission-enlarged-text
branch_strategy: Planning artifacts for this mission were generated on claude/mission-enlarged-text. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-enlarged-text unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
- T004
history:
- at: '2026-12-29T19:30:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: frontend-freddy
authoritative_surface: web-ui/src/
create_intent: []
execution_mode: code_change
owned_files:
- web-ui/src/styles.css
- web-ui/src/app/ui/breadcrumb.ts
- web-ui/src/app/ui/structured-value.ts
- web-ui/src/app/features/charter/pages/connection.page.ts
- web-ui/src/app/features/charter/pages/effective-artifact.page.ts
- web-ui/src/app/features/charter/pages/artifact.page.ts
- web-ui/src/app/features/charter/pages/pack.page.ts
- web-ui/src/app/features/charter/pages/activation.page.ts
- web-ui/src/app/features/charter/organisms/registration-status.ts
- web-ui/src/app/features/charter/organisms/registration-form.ts
- web-ui/src/app/features/charter/organisms/pack-chooser.ts
- web-ui/src/app/features/charter/organisms/problem-view.ts
- web-ui/src/app/features/charter/organisms/governance-reports.ts
- web-ui/src/app/features/charter/organisms/write-outcome.ts
- web-ui/src/app/features/charter/organisms/preset-list.ts
- web-ui/src/app/features/charter/organisms/reference-list.ts
role: implementer
tags: []
tracker_refs:
- '#57'
---

# Work Package Prompt: WP01 - Pages fit with enlarged text

## Do This First: Load Agent Profile

Load the assigned profile (`frontend-freddy`) with `/spk-charter-profile-load` (or `spec-kitty agent profile show frontend-freddy`). Then read `AGENT.md`, `web-ui/AGENTS.md`, and this mission's `spec.md`, `plan.md` and `research.md`.

## Objective

With text at 200% no page, tab or state after an action is wider than the window from 320 to 1280 px. At the normal text size nothing changes where the values fitted before.

## Subtasks

### T001 - Browser checks, red first

`web-ui/e2e/enlarged-text.spec.ts` in `research/browser-checks.patch`: every page and tab with all details open at nine widths; a chosen pack, a change that is done or refused, a registration; one column or two; a name of 40 characters; no broken button label; a refusal with violations that can be read; "Dismiss" in its row at 100%.

### T002 - Lists of facts (#57)

`@utility fact-list` in `styles.css`, used by the seven lists, as in `plan.md`.

### T003 - Rows and names

`flex-wrap` and `wrap-anywhere` as in `plan.md`. Look at every button inside a place that gets `wrap-anywhere`.

### T004 - Pictures

Before and after at 390 px with text at 200%, device scale factor 2, light and dark, in `design/`. Look at them. Compare every page and tab at 320, 390, 768 and 1280 px at the normal text size, pixel for pixel.

## Definition of Done

`npm test` in `host`, `npm run build` and `npm test -- --watch=false` in `web-ui` pass without a budget warning; the browser checks are red without and green with the change in the trial merge; axe finds nothing new at 320 px with text at 200% and at 1280 px. No model names, personal details or machine paths.
