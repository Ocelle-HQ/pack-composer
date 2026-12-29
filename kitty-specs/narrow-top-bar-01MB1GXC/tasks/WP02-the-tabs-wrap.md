---
work_package_id: WP02
title: The tabs wrap
dependencies:
- WP01
requirement_refs:
- FR-005
- FR-007
- NFR-001
- NFR-002
- C-001
- C-002
- C-003
planning_base_branch: claude/mission-narrow-top-bar
merge_target_branch: claude/mission-narrow-top-bar
branch_strategy: Planning artifacts for this mission were generated on claude/mission-narrow-top-bar. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-narrow-top-bar unless the human explicitly redirects the landing branch.
subtasks:
- T004
- T005
- T006
history:
- at: '2026-12-29T18:38:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: frontend-freddy
authoritative_surface: web-ui/libs/ui/tabs/
create_intent: []
execution_mode: code_change
owned_files:
- web-ui/libs/ui/tabs/src/lib/hlm-tabs-list.ts
role: implementer
tags: []
tracker_refs:
- '#48'
---

# Work Package Prompt: WP02 - The tabs wrap

## Do This First: Load Agent Profile

Load the assigned profile (`frontend-freddy`) with `/spk-charter-profile-load` (or `spec-kitty agent profile show frontend-freddy`). Then read `AGENT.md`, `web-ui/AGENTS.md`, and this mission's `spec.md`, `plan.md` and `research.md`.

## Objective

Every tab of an activation, a pack and Register is inside the window from 320 px up, at 100% and 200% text. A row that fits looks as before.

## Subtasks

### T004 - Browser check, red first

`web-ui/e2e/tabs.spec.ts` in `research/browser-checks.patch`: every tab inside its row and the window, at least 24 px high; the page as wide as the window at the normal text size; one row 32 px high from 768 px. Red with WP01 done and this package not.

### T005 - The change (#48)

Classes in `HlmTabsList` as in `plan.md`. Not in `listVariants`, not in `hlm-tabs-trigger.ts` (pull requests 22 and 39 change it), not in `activation.page.ts`. Horizontal tabs only.

### T006 - Pictures

Before and after at 390 px, device scale factor 2, light and dark, in `design/` of this folder. Look at them. Compare an activation, a pack and Register at 768 and 1280 px before and after, pixel for pixel.

## Definition of Done

As in WP01.
