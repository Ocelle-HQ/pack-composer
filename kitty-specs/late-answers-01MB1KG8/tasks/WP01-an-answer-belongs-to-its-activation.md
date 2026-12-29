---
work_package_id: WP01
title: An answer belongs to its activation
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- FR-004
- FR-005
- FR-006
- FR-007
planning_base_branch: claude/mission-late-answers
merge_target_branch: claude/mission-late-answers
branch_strategy: Planning artifacts for this mission were generated on claude/mission-late-answers. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-late-answers unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
phase: Phase 1 - Fix
history:
- at: '2026-12-29T19:20:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: frontend-freddy
authoritative_surface: web-ui/src/app/features/charter/
create_intent:
- web-ui/src/app/features/charter/pages/late-create.spec.ts
- web-ui/src/app/features/charter/pages/late-answers.spec.ts
execution_mode: code_change
owned_files:
- docs/architecture.md
- web-ui/src/app/features/charter/pages/activation.page.ts
- web-ui/src/app/features/charter/pages/late-answers.spec.ts
- web-ui/src/app/features/charter/pages/late-create.spec.ts
- web-ui/src/app/features/charter/pages/new-activation.page.ts
- web-ui/src/app/features/charter/state/activation.state.ts
role: implementer
tags: []
task_type: implement
tracker_refs: []
---

# Work Package Prompt: WP01 - An answer belongs to its activation

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show frontend-freddy` and `spec-kitty charter context --action implement --json`, and work by them.

## Objective

One repair in two product commits, each with its tests. Read `spec.md`, `plan.md`, `research.md`, `AGENT.md`, `web-ui/AGENTS.md` and the files you own.

## Subtasks

### T001 - Failing tests

`pages/late-answers.spec.ts`, on `ActivationPage` with the real router and the fixture port, the answer to the write held back by the test. Two activations, "one" and "two". Look at the call of `Router.navigate`, not at the address: the address follows later, so it would still look right on the unfixed code.

Red on the unfixed code:

- For a stale revision, a refusal, a failure in Charter and no answer: "two" tells nothing and is not read again; back on "one" the words are there and "one" is read again.
- A done delete: "two" stays, and back on "one" the page says that it is done. So too for another page that takes the place of this one, and for one that is still loading.
- A done change that is no delete: told on "one" only.
- Told once: gone after the person has read it and left.
- "two" does not say that Charter is asked, and can be changed; two answers in either order are each told in their own place.
- For an activation Charter cannot read: told on return; no leaving from another page.
- The confirmation is open and the program changes the address: it closes, and nothing is deleted.
- `pages/late-create.spec.ts`: an activation is created after the person went to another page, or while that page is loading: they are not taken away.
- From the landing pass: a delete that is done after the address names "two" but before "two" is drawn leads nobody away; while "New activation" waits to go on, no second one can be created.

Guards, each proved by a break:

- Still on "New activation": the page of the new one opens.
- Back before the answer: "Asking Charter…", locked, one request; then the answer is told and "one" is read again when it may have changed; a done delete leads to the list.

### T002 - The repair

As the plan's table says, with the document in the same commit.

Commits: `fix(web-ui): keep the answer to a change with its activation` and `fix(web-ui): do not take the person away when an activation is created late`.

### T003 - Proof

`red-proof.md` in the mission's folder: each test, red on what, and the message; each part of the repair broken alone. Whole web suite, host tests and build at the commit.

## Rules

- Only `owned_files` change, and `red-proof.md`. Existing specs stay as they are.
- Strict types, no `any`.
- No personal data, machine paths, AI model names or mission names in product or test files or in commit messages.
- Never run `playwright install`.

## Definition of Done

- Two product commits, each green by itself, with red proof. Whole suite, host tests and build pass, without a budget warning.

## Review guidance

- Can an answer be told in the wrong place, or be lost while the page is there?
- Can a second change of the same activation be sent while the first is awaited?
- Break each part alone: does a test fail for that reason?
