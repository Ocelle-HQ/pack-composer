---
work_package_id: WP01
title: The bar wraps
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
planning_base_branch: claude/mission-narrow-top-bar
merge_target_branch: claude/mission-narrow-top-bar
branch_strategy: Planning artifacts for this mission were generated on claude/mission-narrow-top-bar. Completed changes must merge back into claude/mission-narrow-top-bar.
subtasks:
- T001
- T002
- T003
history:
- at: '2026-12-29T18:30:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: frontend-freddy
authoritative_surface: web-ui/src/app/layout/
create_intent: []
execution_mode: code_change
owned_files:
- web-ui/src/app/layout/app-shell.ts
role: implementer
tags: []
---

# Work Package Prompt: WP01 - The bar wraps

## Do This First: Load Agent Profile

Load the assigned profile (`frontend-freddy`) with `/spk-charter-profile-load` (or `spec-kitty agent profile show frontend-freddy`). Then read `AGENT.md`, `web-ui/AGENTS.md`, `docs/architecture.md`, and this mission's `spec.md`, `plan.md` and `research.md`.

## Objective

Nothing in the bar passes the window from 320 px up, at 100% and 200% text, with every status. A bar of several rows scrolls away. From 768 px nothing changes.

## Subtasks

### T001 - Browser check, red first

`web-ui/e2e/top-bar.spec.ts`, written against pull request 22's runner and fixture build in a trial merge, and kept in this folder as `research/top-bar-check.patch` (it only adds the file). In light and dark:

- the bar's links, status and button are inside the window at 320, 390, 600, 768 and 1280 px, with each status, at 100% and 200% text, and do not lie on each other; the page itself does not scroll sideways on Connection, Offering, Activations and Register at 100%;
- at 320 and 390 px the bar leaves when the page is scrolled, and no focused element is under it on a walk with Tab and Shift+Tab;
- at every width Tab goes through name, four links, status, theme choice, and their places on screen follow that order;
- at 768 and 1280 px the bar is one row of 57 px and stays at the top.

The first two are red on the old code. The last two hold before and after and stand beside them. Set the text of the status in the page: the fixture build knows only one answer, and only the length matters.

### T002 - The change

Classes in `app-shell.ts` as in `plan.md`. Do not touch the line of the status link, nor the lines beside it.

### T003 - Pictures

Before and after at 390 px, device scale factor 2, light and dark, in `design/` of this folder, with a status of the greatest length. Look at them.

## Definition of Done

`npm test` in `host`, `npm run build` and `npm test -- --watch=false` in `web-ui` pass without a budget warning; the browser check is red without and green with the change in the trial merge; axe finds nothing at 320 and 1280 px; the red output is quoted in the handoff note. No model names, personal details or machine paths.
