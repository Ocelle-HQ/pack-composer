---
work_package_id: WP01
title: A request to read is never dropped
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- FR-004
- FR-005
planning_base_branch: claude/mission-reread-after-change
merge_target_branch: claude/mission-reread-after-change
branch_strategy: Planning artifacts for this mission were generated on claude/mission-reread-after-change. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-reread-after-change unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
phase: Phase 1 - Fix
history:
- at: '2026-12-29T18:50:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: implementer-ivan
authoritative_surface: web-ui/src/app/features/charter/
create_intent:
- web-ui/src/app/features/charter/pages/change-while-reading.spec.ts
execution_mode: code_change
owned_files:
- docs/architecture.md
- web-ui/src/app/features/charter/state/charter-view.ts
- web-ui/src/app/features/charter/state/charter-view.spec.ts
- web-ui/src/app/features/charter/pages/change-while-reading.spec.ts
role: implementer
tags: []
task_type: implement
tracker_refs: []
---

# Work Package Prompt: WP01 - A request to read is never dropped

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show implementer-ivan` and `spec-kitty charter context --action implement --json`, and work by them.

## Objective

Make `reload()` of `charterResource` lead to a read that starts after it, in every state. Read `spec.md`, `plan.md`, `research.md`, `AGENT.md`, `web-ui/AGENTS.md`, `charter-view.ts` and `paged-list.ts`.

## Branch Strategy

Work in the workspace that `spec-kitty agent action implement WP01` names. Planning base and merge target: `claude/mission-reread-after-change`.

## Subtasks

### T001 - Tests

In `state/charter-view.spec.ts`, with a loader whose answers the test gives one by one:

- `reload()` during a re-read: when the older answer comes, a further read starts; what was shown stays, refreshing; the older answer is never shown; the newer one is.
- The same during the first load: loading until the newer answer is in.
- `reload()` between the older answer and its display.
- An older read that rejects, and one that is refused, do not keep the newer one back.
- Ten calls during one read, with Angular running between them: one more read, and only after the first is answered. A dependent that looks at the view sees one change to refreshing.
- Other params while a read waits: read at once, from loading; the waiting read is never sent.
- The resource is destroyed while a read waits: the waiting read is never sent.
- `reload()` with nothing chosen sends nothing; choosing then reads once.
- An answer nobody looked at before `reload()` is kept all the same.

In `pages/change-while-reading.spec.ts`, with a port that extends `FixtureCharterPort` and holds answers back:

- `ActivationPage`: "Read again", then a change while it is read; the page ends on the state after the change, and the next change names the new tag.
- `RegistrationState`: the offering is read again after a finished registration although a read of it was under way.

The first five and both page tests must fail on the unfixed code; the others are guards. Run them there and keep the messages.

### T002 - The change

- `state/charter-view.ts` as in the plan. The type `CharterResource` stays.
- `docs/architecture.md`: in the rule "Every view has five states", say that a request to read again during a read leads to one more read after it, and that the older answer is not shown.

### T003 - Proof

Keep red messages, the breaks of the guards and the test counts in `red-proof.md`. Run the whole suite, the host tests and the build.

## Rules

- Only `owned_files` change, and `red-proof.md` in the mission's folder. Existing tests and the fixture adapter stay as they are.
- Follow the existing specs: Vitest globals, `TestBed`, plain sentence titles. Strict types, no `any`. No real waiting.
- No personal data, machine paths, issue numbers, AI model names or mission names in product or test files.
- `npx playwright install` is never run; Chromium is there already.

## Definition of Done

- One commit with code, tests and documentation, green by itself, with red proof. Whole suite, host tests and build pass, without a budget warning.

## Review guidance

- Break each part of the change alone (the count, the wait, the check for being overtaken, the kept answer, the look before `reload()`): does a test fail for that reason?
- Can any order of answers, requests and changed params show an older answer, or leave the view refreshing for ever?
- Does any user of `charterResource` send more than research.md says?
