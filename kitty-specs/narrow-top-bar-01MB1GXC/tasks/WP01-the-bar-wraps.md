---
work_package_id: WP01
title: The bar wraps and covers nothing
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- FR-004
- FR-005
- FR-006
- NFR-001
- NFR-002
- C-001
- C-002
- C-003
planning_base_branch: claude/mission-narrow-top-bar
merge_target_branch: claude/mission-narrow-top-bar
branch_strategy: Planning artifacts for this mission were generated on claude/mission-narrow-top-bar. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-narrow-top-bar unless the human explicitly redirects the landing branch.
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
- web-ui/src/styles.css
role: implementer
tags: []
tracker_refs:
- '#43'
- '#49'
---

# Work Package Prompt: WP01 - The bar wraps and covers nothing

## Do This First: Load Agent Profile

Load the assigned profile (`frontend-freddy`) with `/spk-charter-profile-load` (or `spec-kitty agent profile show frontend-freddy`). Then read `AGENT.md`, `web-ui/AGENTS.md`, `docs/architecture.md`, and this mission's `spec.md`, `plan.md` and `research.md`.

## Objective

Nothing in the bar passes the window from 320 px up, at 100% and 200% text, with every known status. A bar of several rows scrolls away. Where the bar stays, nothing with the focus is under it. From 768 px, at the normal text size, nothing changes to look at.

## Subtasks

### T001 - Browser checks, red first

`web-ui/e2e/top-bar.spec.ts`, written against pull request 22's runner and fixture build in a trial merge. It goes into `research/browser-checks.patch` of this folder, which only adds files. In light and dark:

- red on the old code: the four pages are as wide as the window at 320, 390 and 600 px with each status; everything in the bar is inside the window and nothing lies on anything else, at 100% and 200%; in the windows named in User Story 2 the bar leaves (narrow) and no focus is under it (narrow and wide);
- guards that hold before and after: Tab goes through name, four links, status and theme choice, in the order on screen; at 768 and 1280 px, also beside a scrollbar that takes room, the bar is one row of 57 px and stays.

Set the text of the status in the page: the fixture build knows one answer, and only the length matters. Switch transitions off: buttons change their size over time.

### T002 - The bar (#43)

Classes in `app-shell.ts` as in `plan.md`. Do not touch the line of the status link, nor the lines beside it. One commit.

### T003 - The focus (#49)

`scroll-padding-top` in `styles.css` as in `plan.md`. One commit. Its checks are red with only T002 done.

## Definition of Done

`npm test` in `host`, `npm run build` and `npm test -- --watch=false` in `web-ui` pass without a budget warning; the browser checks are red without and green with the change in the trial merge; axe finds nothing at 320 and 1280 px. The orchestrator commits the files of the mission folder. No model names, personal details or machine paths.
