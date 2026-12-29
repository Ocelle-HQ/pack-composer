---
work_package_id: WP01
title: The notice goes when its request is met
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- FR-004
planning_base_branch: claude/mission-stale-notice-goes
merge_target_branch: claude/mission-stale-notice-goes
branch_strategy: Planning artifacts for this mission were generated on claude/mission-stale-notice-goes. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-stale-notice-goes unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
phase: Phase 1 - Fix
history:
- at: '2026-12-29T21:20:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: implementer-ivan
authoritative_surface: web-ui/src/app/features/charter/
create_intent:
- web-ui/src/app/features/charter/pages/stale-notice.spec.ts
execution_mode: code_change
owned_files:
- docs/architecture.md
- web-ui/src/app/features/charter/pages/activation.page.ts
- web-ui/src/app/features/charter/pages/stale-notice.spec.ts
- web-ui/src/app/features/charter/state/activation.state.ts
- web-ui/src/app/features/charter/state/charter-view.ts
role: implementer
tags: []
task_type: implement
tracker_refs:
- '#80'
---

# Work Package Prompt: WP01 - The notice goes when its request is met

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show implementer-ivan` and `spec-kitty charter context --action implement --json`, and work by them.

## Objective

Make the change as `plan.md` describes it, in one commit with its tests and its lines in `docs/architecture.md`. Read `spec.md`, `plan.md`, `research.md`, `AGENT.md`, `web-ui/AGENTS.md` and the files you own.

## Subtasks

### T001 - The failing tests

`pages/stale-notice.spec.ts`, on the page, with the fixture adapter. For both buttons: the notice stays until the activation is answered and is gone then, also at the same revision; it stays when the reading is refused or not answered, and goes with a later one; the next change names the new revision. The focus stays on "Read again", and goes from "Read it again" to the chosen tab only when the notice goes. "Try again" in a section, which takes the focus then; an open confirmation keeps it; a second change meanwhile; a reading that was under way; coming back to the activation. The delete at the revision of Charter's list: goes with the new list or with the activation, stays without either. Guards: the three other notices.

### T002 - The change

The parts of `plan.md`.

### T003 - Proof

With only the new tests in place, run them and keep the messages in `red-proof.md`. Prove each part of the change and each guard by a break. Then the whole suite, the host tests and the build.

Chromium and the merge with the open branches belong to the landing check.

## Rules

- Only `owned_files` change, and `red-proof.md` in the mission's folder. Existing specs stay as they are.
- Plain sentence titles, strict types, no `any`, no real waiting.
- No personal data, machine paths, issue numbers, AI model names or mission names in product or test files.
- `npx playwright install` is never run.

## Definition of Done

- One commit, green, with red proof. Whole suite, host tests and build pass, without a budget warning.

## Review guidance

- Revert each product edit alone: does a test fail for that reason?
- Can the notice go although the page still shows the old state, or stay beside a new one, in any order of answers and presses?
- Can the focus end on the body, or leave a button it should stay on?
