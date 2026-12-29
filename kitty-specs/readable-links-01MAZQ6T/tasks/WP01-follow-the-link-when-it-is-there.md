---
work_package_id: WP01
title: Follow the link when it is there
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- FR-004
- FR-005
- FR-006
- FR-007
planning_base_branch: claude/mission-readable-links
merge_target_branch: claude/mission-readable-links
branch_strategy: Planning artifacts for this mission were generated on claude/mission-readable-links. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-readable-links unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
- T004
phase: Phase 1 - Fix
history:
- at: '2026-12-29T01:55:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: implementer-ivan
authoritative_surface: web-ui/src/app/features/charter/
create_intent:
- web-ui/src/app/features/charter/organisms/effective-table.spec.ts
- web-ui/src/app/features/charter/pages/pack-kinds.spec.ts
- web-ui/src/app/features/charter/pages/kind-filter-word.spec.ts
execution_mode: code_change
owned_files:
- docs/architecture.md
- web-ui/src/app/features/charter/data-access/charter.models.ts
- web-ui/src/app/features/charter/organisms/effective-table.ts
- web-ui/src/app/features/charter/organisms/effective-table.spec.ts
- web-ui/src/app/features/charter/pages/pack-kinds.spec.ts
- web-ui/src/app/features/charter/pages/kind-filter-word.spec.ts
- web-ui/src/app/features/charter/state/activation.state.ts
- web-ui/src/app/features/charter/state/pack.state.ts
- web-ui/src/app/features/charter/testing/fixture-charter-port.ts
role: implementer
tags: []
task_type: implement
tracker_refs:
- '#36'
---

# Work Package Prompt: WP01 - Follow the link when it is there

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show implementer-ivan` and `spec-kitty charter context --action implement --json`, and work by them.

## Objective

Three small repairs, each in one product commit with its tests. Read `spec.md`, `plan.md`, `research.md`, `AGENT.md`, `web-ui/AGENTS.md` and the files you own.

## Branch Strategy

Work in the workspace that `spec-kitty agent action implement WP01` names. Merge target: `claude/mission-readable-links`.

## Subtasks

### T001 - Items of an activation (FR-001, FR-002, FR-003, FR-005, FR-007)

First `organisms/effective-table.spec.ts`. The answers are constants of the spec file, copied in shape from Charter (research R1), so the same file runs before and after the repair.

Red on the unfixed code:

- An anti-pattern without `_links`: its name is in the row, and no `a` in the row holds it. The row's only link is the pack's.
- An item whose `_links` is there without `effective-artifact` (only `artifact`): the same. No kind of today's Charter answers so, and the test says it.
- The name that is no link has nothing of a control: no `href`, `role`, `tabindex` or `hover:underline`.
- On the page (`ActivationPage`) with the fixture port without overrides: read the items from the port itself; every item with the link is a link, every other is not, and there is at least one of each. Take its red with the fixture port already changed and `effective-table.ts` not: it must fail because the anti-pattern's name is a link, not on "at least one of each".

- The name that is a link has the class `underline`; the plain name has not. jsdom sees no style sheet, so the look itself is checked in Chromium later.

Guards, green before and after, each proved by a break:

- An item with the link: `href` is Pack Composer's page `/activations/my-project/directive/DIRECTIVE_001`, not Charter's address.
- An anti-pattern with the link is a link (proved by a break that tells kinds apart).
- On an anti-pattern without the link, Select, Unselect, Exclude and Reactivate each emit their intention with its kind and id.

Then the repair:

- `effective-table.ts`: as the plan says, with `underline underline-offset-4` on the name that is a link; the pack's link keeps its look. The comment of the class says when a name is a link.
- `fixture-charter-port.ts`: `_links` on the items of `FIXTURES.effective` as Charter sends them (addresses with `/api/v1`), the number of its items unchanged, because a spec of an open branch counts them; the default answer of `effectiveArtifacts()` adds an anti-pattern without `_links` as its last item and counts it in `summary`. Leave `effectiveArtifact()` alone: another mission changes it. Change as few lines as you can.
- `docs/architecture.md`: one bullet in "What is deliberately not here", between two bullets that are there: no list of the kinds Charter can show; a name in an activation's list is a link only when Charter's answer for it carries the link to read it, and the page opened is Pack Composer's own.

Commit: `fix(web-ui): link an item only when Charter can show it`.

### T002 - Kinds of a pack (FR-004, FR-005)

First `pages/pack-kinds.spec.ts`, on `PackPage` and `ActivationPage`, with the kinds as Charter answers them (all 19 rows of `/offering/kinds`, recorded in `research/charter-kinds.json`, with `artifactKind` where it is there) as a constant of the spec file. In every test here, leave the glossary's option (`glossary_context` or `glossary`) out of the comparison: `kind-filter-word.spec.ts` pins it.

Red:

- The pack's filter offers "every kind" and exactly the kinds whose row carries `artifacts`, in Charter's order.
- With two rows altered, an `anti_pattern` that carries `artifacts` is offered and a `directive` without it is not. This fails a repair that lists kinds.
- With the fixture port without overrides: read the kinds from the port; the filter offers exactly those with `artifacts`, and there is at least one row with `artifact: true` with the link and one without. Take its red with the port changed and `pack.state.ts` not.

Guard: the activation's filter offers exactly the activatable kinds, `anti_pattern` and `step_enhancement` among them (proved by asking for the link there too).

Then `KindEntry._links` in `charter.models.ts`, the condition in `pack.state.ts` with its comment, the kinds of the fixture port as the plan says, and the filter's half of the bullet in `docs/architecture.md`.

Commit: `fix(web-ui): offer only the kinds Charter lists in a pack`.

### T004 - The word the filters send (FR-006)

This commit must be able to be taken out alone, so its tests are in a file of their own, `pages/kind-filter-word.spec.ts`, on both pages, with a glossary row as Charter answers it (`kind: glossary_context`, `artifactKind: glossary`).

Red, on each page: the filter offers `glossary` and not `glossary_context`; choosing it asks Charter's port for the kind `glossary`. A row of an invented kind with another `artifactKind` is offered under that word, which fails a repair that translates the one name.

Guard: a row without `artifactKind` is offered under its `kind`.

Then both states offer `artifactKind ?? kind`, with one comment on why. The specs of T002 must hold before and after this commit: their glossary row leaves the expected option to this file.

Commit: `fix(web-ui): filter by the kind word Charter's lists take`.

### T003 - Proof

Write `red-proof.md` in the mission's folder: each test, red on what (unfixed code, or the break for a guard), and the message. Run the whole web suite and the build at each of the three commits, and once more with the third reverted in a throwaway worktree (remove it afterwards); run the host tests at the end.

## Rules

- Only `owned_files` change, and `red-proof.md`. Existing specs stay as they are.
- Follow the existing specs: Vitest globals, `TestBed`, plain sentence titles. Strict types, no `any`.
- No kind is named in product code. Leave `effective-artifact.page.ts` and `artifact-table.ts` alone.
- No personal data, machine paths, issue numbers, AI model names or mission names in product or test files or in commit messages.
- Never run `playwright install`.

## Definition of Done

- Three product commits, each green by itself, with red proof. Whole suite, host tests and build pass, without a budget warning.

## Review guidance

- Revert each product edit alone: does a test fail for that reason?
- Would a repair that lists kinds pass? It must not.
- Does the fixture say anything Charter does not?
