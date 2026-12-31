---
work_package_id: WP01
title: Refused packs on the Packs tab
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- FR-004
- FR-005
planning_base_branch: claude/mission-refused-roots
merge_target_branch: claude/mission-refused-roots
branch_strategy: Planning artifacts for this mission were generated on claude/mission-refused-roots. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-refused-roots unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
phase: Phase 1 - Fix
history:
- at: '2026-12-29T18:30:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: implementer-ivan
authoritative_surface: web-ui/src/app/features/charter/
create_intent:
- web-ui/src/app/features/charter/pages/refused-root-packs.spec.ts
execution_mode: code_change
owned_files:
- docs/architecture.md
- web-ui/src/app/features/charter/pages/activation.page.ts
- web-ui/src/app/features/charter/pages/refused-root-packs.spec.ts
- web-ui/src/app/features/charter/state/activation.state.ts
role: implementer
tags: []
task_type: implement
---

# Work Package Prompt: WP01 - Refused packs on the Packs tab

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show implementer-ivan` and `spec-kitty charter context --action implement --json`, and work by them.

## Objective

Make the section "The packs it builds on" show what Charter refuses, what it offers, or that it offers nothing. Read `spec.md`, `plan.md`, `research.md`, `AGENT.md`, `web-ui/AGENTS.md` and the files you own. The model is the open change of "New activation": `git show origin/claude/explorer-fixes:web-ui/src/app/features/charter/pages/new-activation.page.ts` and `refused-closures-to-build-on.spec.ts` beside it.

## Branch Strategy

Work in the workspace that `spec-kitty agent action implement WP01` names. Planning base and merge target: `claude/mission-refused-roots`.

## Subtasks

### T001 - Tests, `pages/refused-root-packs.spec.ts`

On `ActivationPage` with `FixtureCharterPort`. Look only inside the section labelled by `roots-heading`; the closure table above it also names packs.

- Only refused closures: the section shows the heading of the refused closures and Charter's detail of each, no chooser, and not the message that there are none.
- Packs and a refused closure: the same, the chooser has a box for every pack on offer, and the refusal stands before it.
- `packs: []` with `refusedClosures` missing, and with an empty list: the message, no chooser, no refused closures.
- Charter refuses to read the offering: the refusal is named "Charter refused to read the offering".
- Guard, for a root pack named by a refused closure and for one that is nowhere in the offering: the document names it first, with a further member of its entry; add `python` and save; the document sent has that entry unchanged at its place, then the others. Where the offering has packs and refuses nothing, also check that no refused closures are shown.

Run them on the unfixed code and keep the messages.

### T002 - The change

- `activation.state.ts`: the rule for empty at `offering`, written as in the open change.
- `activation.page.ts`: only the frame of that section and the imports. Same parts, order, class and words as "New activation"; `initial`, `submitLabel`, `disabled` and `choose` of the chooser stay as they are.
- `docs/architecture.md`: one sentence inside the rule "Writes are intentions", after its first sentence, so that the last line of the rule does not change (an open branch changes the line after it).

### T003 - Proof

Keep red messages, the breaks of the guards (a save that forgets a pack without a box; refused closures shown although there are none) and the test counts in `red-proof.md`. Run the whole suite, the host tests and the build.

## Rules

- Only `owned_files` change, and `red-proof.md` in the mission's folder. Existing specs and the fixture adapter stay as they are.
- Follow the existing specs: Vitest globals, `TestBed`, plain sentence titles. Strict types, no `any`. No real waiting.
- No personal data, machine paths, issue numbers, AI model names or mission names in product or test files.
- `npx playwright install` is never run; Chromium is there already.

## Definition of Done

- One commit with code, tests and documentation, green by itself, with red proof. Whole suite, host tests and build pass, without a budget warning.

## Review guidance

- Revert each product edit alone: does a test fail for that reason?
- Does the section read like "New activation" of the open change, word for word?
- Is anything outside the Packs tab changed?
