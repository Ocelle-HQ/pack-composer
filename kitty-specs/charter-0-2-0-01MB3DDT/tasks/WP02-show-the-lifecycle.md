---
work_package_id: WP02
title: Show the lifecycle Charter answers
dependencies:
- WP01
requirement_refs:
- FR-009
- FR-005
- FR-007
- FR-008
planning_base_branch: claude/mission-charter-0-2-0
merge_target_branch: claude/mission-charter-0-2-0
branch_strategy: Planning artifacts for this mission were generated on claude/mission-charter-0-2-0. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-charter-0-2-0 unless the human explicitly redirects the landing branch.
subtasks:
- T006
- T007
phase: Phase 1 - Fix
history:
- at: '2026-12-30T12:45:00Z'
  actor: system
  action: Prompt written after the review of WP01
agent_profile: frontend-freddy
authoritative_surface: web-ui/src/app/features/charter/organisms/
execution_mode: code_change
owned_files:
- web-ui/src/app/features/charter/organisms/mission-type-definition.ts
role: implementer
tags: []
task_type: implement
tracker_refs: []
---

# Work Package Prompt: WP02 - Show the lifecycle Charter answers

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show frontend-freddy` and `spec-kitty charter context --action implement --json`, and work by them.

## Subtasks

### T006 - The lifecycle (FR-009)

`organisms/artifact-body.spec.ts`. Red: a mission type with `workPackageLifecycle`, as the contract's scenario "effective-mission-type-definition" at v0.2.0 answers it, has it once, under "Lifecycle", with a state's outcome and an edge's guard and its source; "names no lifecycle" is not said. Guard: without the member it is said. Then the two components. Nothing else is laid out anew.

Commit: `fix(web-ui): show the lifecycle Charter answers for a mission type`. It must be possible to leave it out alone.

### T007 - The five points of WP01's review

- `app.spec.ts` matches the version exactly: `0.2.0-rc.10` contains `0.2.0`.
- `pages/item-page.spec.ts`: the page of an item over the stand-in, for a kind other than directive, so that the stand-in's shape is held (FR-008).
- `artifact-body.spec.ts`: the title of a profile comes from its `name`.
- The comment on `ArtifactEnvelope`, and the sentence in `docs/architecture.md` on what follows the body, name the exceptions.
- `research/seen-with-both-charters.md` counts the requests right.

Commit: `test(web-ui): hold the version, the stand-in and the name of a profile`.

## Rules

These files belong to WP01, which is approved; WP02 follows it and changes them as named above. Otherwise the rules of WP01.

## Definition of Done

Whole suite, host tests and build pass at both commits, with red proof in `red-proof.md`. Seen with both released Charters, in a pack and under an activation.
