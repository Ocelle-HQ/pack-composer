---
work_package_id: WP02
title: Say that a section is read again
dependencies:
- WP01
requirement_refs:
- FR-006
- FR-007
- FR-008
planning_base_branch: claude/mission-reread-after-change
merge_target_branch: claude/mission-reread-after-change
branch_strategy: Planning artifacts for this mission were generated on claude/mission-reread-after-change. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-reread-after-change unless the human explicitly redirects the landing branch.
subtasks:
- T004
- T005
- T006
phase: Phase 1 - Fix
history:
- at: '2026-12-29T18:50:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: implementer-ivan
authoritative_surface: web-ui/src/
create_intent:
- web-ui/src/app/ui/announced-note.ts
- web-ui/src/app/ui/announced-note.spec.ts
- web-ui/src/app/features/charter/organisms/charter-view-frame.spec.ts
execution_mode: code_change
owned_files:
- web-ui/src/styles.css
- web-ui/src/app/ui/announced-note.ts
- web-ui/src/app/ui/announced-note.spec.ts
- web-ui/src/app/ui/index.ts
- web-ui/src/app/features/charter/organisms/charter-view-frame.ts
- web-ui/src/app/features/charter/organisms/charter-view-frame.spec.ts
role: implementer
tags: []
task_type: implement
tracker_refs: []
---

# Work Package Prompt: WP02 - Say that a section is read again

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show implementer-ivan` and `spec-kitty charter context --action implement --json`, and work by them.

## Objective

Make a new read visible in every state of `app-charter-view-frame`, and said once for the whole page. Read `spec.md` (story 3), `plan.md`, `research.md`, `charter-view-frame.ts` and the parts of `ui/`.

## Branch Strategy

Work in the workspace that `spec-kitty agent action implement WP02` names. Planning base and merge target: `claude/mission-reread-after-change`.

## Subtasks

### T004 - Tests

- `organisms/charter-view-frame.spec.ts`: for each of ready, empty, refused and unavailable, the note appears beside what is shown while it is refreshing, and goes. Red for the last three; "ready" is a guard. The focus on "Try again" stays through unavailable, refreshing, unavailable (guard).
- `ui/announced-note.spec.ts`: three notes at one moment are said once; a later one is said again; the words do not stay in the page. Red when each note is its own `role="status"`.

### T005 - The change

- `ui/announced-note.ts` with `LiveAnnouncer` of `@angular/cdk/a11y`; `styles.css` takes in the CDK's style that hides the announcer's element.
- `charter-view-frame.ts`: the note above the `@switch`, no longer in a case. An open branch changes the "unavailable" case and the class body: stay away from both.
- `docs/architecture.md`: one sentence in the rule "Every view has five states".

### T006 - Proof

Keep red messages, breaks and counts in `red-proof.md`. Run the whole suite, the host tests and the build.

## Rules

- Only `owned_files` change, one sentence in `docs/architecture.md`, and `red-proof.md` in the mission's folder. Existing tests and the fixture adapter stay as they are.
- Follow the existing specs: Vitest globals, `TestBed`, plain sentence titles. Strict types, no `any`. No real waiting.
- No personal data, machine paths, issue numbers, AI model names or mission names in product or test files.
- `npx playwright install` is never run; Chromium is there already.

## Definition of Done

- One commit with code, tests and documentation, green by itself, with red proof. Whole suite, host tests and build pass, without a budget warning.

## Review guidance

- Is the note said once on the Connection page, where one press reads two sections?
- Can the announcer's element be seen, or be found by someone who reads the page later?
- Does the state below the note get built again when the note comes or goes?
