---
work_package_id: WP01
title: Filter choices that Charter answers
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- FR-004
- FR-005
- FR-006
planning_base_branch: claude/mission-filter-choices
merge_target_branch: claude/mission-filter-choices
branch_strategy: Planning artifacts for this mission were generated on claude/mission-filter-choices. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-filter-choices unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
phase: Phase 1 - Fixes
history:
- at: '2026-12-29T18:35:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: implementer-ivan
authoritative_surface: web-ui/src/app/features/charter/
create_intent:
- web-ui/src/app/features/charter/organisms/kind-filter.ts
- web-ui/src/app/features/charter/pages/kind-filter.spec.ts
- web-ui/src/app/features/charter/pages/state-filter-choices.spec.ts
execution_mode: code_change
owned_files:
- docs/architecture.md
- web-ui/src/app/features/charter/organisms/index.ts
- web-ui/src/app/features/charter/organisms/kind-filter.ts
- web-ui/src/app/features/charter/pages/activation.page.ts
- web-ui/src/app/features/charter/pages/kind-filter.spec.ts
- web-ui/src/app/features/charter/pages/pack.page.ts
- web-ui/src/app/features/charter/pages/state-filter-choices.spec.ts
- web-ui/src/app/features/charter/state/activation.state.ts
role: implementer
tags: []
task_type: implement
tracker_refs:
- '#41'
- '#45'
---

# Work Package Prompt: WP01 - Filter choices that Charter answers

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show implementer-ivan` and `spec-kitty charter context --action implement --json`, and work by them.

## Objective

Repair both bugs with the smallest edits, each in its own commit with its tests and its lines in `docs/architecture.md`. Read `spec.md`, `plan.md`, `research.md`, `AGENT.md`, `web-ui/AGENTS.md` and the files you own.

## Branch Strategy

Work in the workspace that `spec-kitty agent action implement WP01` names. Planning base and merge target: `claude/mission-filter-choices`.

## Subtasks

### T001 - #41, states only, FR-001 and FR-002

- `activation.state.ts`: a constant with the three names of the contract's `EffectiveArtifactState`, with a comment that names the contract, its version and why it stands here; `stateChoices` takes from the summary only those. The chosen state stays, as today. `summaryEntries` and the counts stay as they are.
- `state-filter-choices.spec.ts`, on the page, with a port that answers as a running Charter does: a summary of six counts, and a 400 for a `state` that is none. Red: the filter offers exactly "every state" and the three. Red: choosing each choice in turn never ends in a refusal and each asks for what it says. Guard: the six counts stand above the list with their numbers.
- That the chosen state stays (story 1, scenario 3) is held by `state-filter.spec.ts`.
- `docs/architecture.md`: the point "A filter shows what the list asks for".

### T002 - #45, kinds that could not be read, FR-003 to FR-006

- `organisms/kind-filter.ts` as the plan describes, exported from `index.ts`; both pages use it in place of their own select. The page of an activation puts its State filter inside it. Once the kinds are read both pages look as they do today. The select keeps its `<label>` with a `<span>`: tests of an open branch find it so.
- `reloadAll` reads the kinds again when they are not read yet. `activatableKinds` and `artifactKinds` stay as they are: an open branch changes them.
- `kind-filter.spec.ts`, each case on both pages:
  - What is shown when the kinds are refused (Charter's title, status and detail), unavailable (with a problem, and with a reason only) and being read. A pending read never settles `whenStable()`: use a helper such as `turn` in `state-filter.spec.ts`, and assert the text.
  - Asking again until it is answered: the names offered are those of that page (they differ between the pages: give the kinds an entry each page leaves out), one is chosen, and the list is asked for it. The same with kinds read at once (guard).
  - Asking again until it fails once more, also from refused to unavailable: the new reason and the status line.
  - Focus: on the select after an answer, still on the button after another failure. The button is never disabled; assert it while the read is pending. On the unfixed code these are red because there is no button; prove the focus itself by a break.
  - Guards: a press counts only until its own answer. Press, fail, let focus fall to the body, then let "Read again" bring the kinds: focus does not move. The same when no button was pressed.
  - Guards: the rows are there in every state of the kinds, and another list can be had: by State on the activation, by "Load more" on the pack.
  - The page of an activation reads again with kinds not read; and with kinds read (guard: no second read).
- `docs/architecture.md`: the same point.

### T003 - Proof

For each commit: with only the new tests in place, run them and keep the failure messages in `red-proof.md`; every one that NFR-001 names must fail on the assertion it is about. List the tests that pass already as guards and prove each by a break of the fixed code. Then run the whole suite, the host tests and the build.

The look in Chromium and the merge with the open branches belong to the landing check.

## Rules

- Only `owned_files` change, and `red-proof.md` in the mission's folder. Existing specs and the fixture adapter stay as they are.
- Follow the existing specs: Vitest globals, `TestBed`, `FixtureCharterPort`, plain sentence titles. Strict types, no `any` in new code. No real waiting.
- Every "nothing happens" check has a positive control on the same set-up.
- No personal data, machine paths, issue numbers, AI model names or mission names in product or test files.
- `npx playwright install` is never run.

## Definition of Done

- Two commits, in the order of the subtasks, each green by itself, with red proof. Whole suite, host tests and build pass, without a budget warning.

## Review guidance

- Revert each product edit alone: does a test fail for that reason?
- Would a test pass if the message were shown but the button did nothing, or the list were hidden?
- Does either page look or behave differently from before when the kinds are read at once?
