---
work_package_id: WP01
title: Follow what Charter 0.2.0 answers
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- FR-004
- FR-005
- FR-006
- FR-007
- FR-008
planning_base_branch: claude/mission-charter-0-2-0
merge_target_branch: claude/mission-charter-0-2-0
branch_strategy: Planning artifacts for this mission were generated on claude/mission-charter-0-2-0. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-charter-0-2-0 unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
- T004
- T005
phase: Phase 1 - Fix
history:
- at: '2026-12-30T12:20:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: frontend-freddy
authoritative_surface: web-ui/src/app/features/charter/
create_intent:
- web-ui/src/app/features/charter/data-access/effective-standing.spec.ts
- web-ui/src/app/features/charter/organisms/artifact-body.spec.ts
- web-ui/src/app/features/charter/pages/item-page.spec.ts
- web-ui/src/app/features/charter/pages/connection-version.spec.ts
execution_mode: code_change
owned_files:
- README.md
- docs/architecture.md
- web-ui/src/app/app.spec.ts
- web-ui/src/app/features/charter/data-access/charter-http.adapter.ts
- web-ui/src/app/features/charter/data-access/charter-port.ts
- web-ui/src/app/features/charter/data-access/charter.models.ts
- web-ui/src/app/features/charter/data-access/effective-standing.spec.ts
- web-ui/src/app/features/charter/organisms/artifact-body.ts
- web-ui/src/app/features/charter/organisms/artifact-body.spec.ts
- web-ui/src/app/features/charter/organisms/effective-table.ts
- web-ui/src/app/features/charter/organisms/effective-table.spec.ts
- web-ui/src/app/features/charter/pages/artifact.page.ts
- web-ui/src/app/features/charter/pages/item-page.spec.ts
- web-ui/src/app/features/charter/pages/connection-version.spec.ts
- web-ui/src/app/features/charter/testing/fixture-charter-port.ts
role: implementer
tags: []
task_type: implement
tracker_refs: []
---

# Work Package Prompt: WP01 - Follow what Charter 0.2.0 answers

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show frontend-freddy` and `spec-kitty charter context --action implement --json`, and work by them.

## Objective

Four small repairs, each in one product commit with its tests. Read `spec.md`, `plan.md`, `research.md`, `AGENT.md`, `web-ui/AGENTS.md` and the files you own.

## Subtasks

### T001 - The item's standing (FR-001, FR-002, FR-003)

First `data-access/effective-standing.spec.ts` on the adapter, with a `FETCH` that answers by address. Bodies follow the contract's examples (`EffectiveArtifactRead.directive`, `EffectiveAssetRead.asset`) and research R1.

Red on the unfixed code:

- 0.2.0, a directive: `…/meta` is asked, once, and its answer and entity tag come back. Nothing else is asked.
- `artifact_not_found` and `activation_not_found` from `/meta` come back, and nothing else is asked.
- An anti-pattern with 0.2.0: `/meta` says `kind_not_found`, the own address a `404` without a code; the first comes back.
- `/meta` refused with 403 or 500, or unanswered: that comes back, and nothing else is asked.

Guards, each proved by a break: an asset with 0.2.0 (`kind_not_found`, then its own read); a directive with rc.10 (`404` without a code, then its own read); an anti-pattern with rc.10 (its own read's `kind_not_found`); an asset no pack holds, and one with a malformed id, with 0.2.0 (the own read's refusal, not the first one's hint); the own read unanswered after "not served" is unavailable; ids are encoded in both addresses.

Then `pages/item-page.spec.ts`: the page of an item over the real adapter and the same sort of `FETCH`.

- Red: a directive with 0.2.0 shows state, reason and pack, and its text from the pack. A mission type with 0.2.0 shows its state and the text of its steps, read at its own address; the bodies carry `completeness`, so the layout of the steps is T003's to prove. Without `offering:read`, the standing is shown, and `403 scope_missing` for the text.
- Guard: a directive with rc.10 shows the same rows.

Then the adapter, the comment in `charter-port.ts`, and in `docs/architecture.md` a sentence in the bullet "No list of kinds that decides…": no open branch touches it.

Commit: `fix(web-ui): read how an item stands where Charter 0.2.0 answers it`.

### T002 - The links of the list (FR-004, FR-008)

`organisms/effective-table.spec.ts` states the old contract: its constant and its last test name `effective-artifact` alone. Red: an item with `meta` and `artifact` is a link. Guards: an item with `effective-artifact` alone (rc.10) is a link; with `artifact` alone it is not. The last test reads the items of the fixture port: readable is what links `meta` or `effective-artifact`.

Then `effective-table.ts`, the links in the fixture port as 0.2.0 sends them, and the sentence on links in `docs/architecture.md`.

Commit: `fix(web-ui): link an item when Charter says how it stands`.

### T003 - Completeness (FR-005, FR-006, FR-008)

`organisms/artifact-body.spec.ts`. Red: a mission type and a directive with `completeness: complete` render exactly as without it (compare the elements' HTML); an agent profile's effective read shows its profile under "Agent profile" and its lineage after it, without the standing the header shows, and names no "Completeness"; a member nobody knows is shown after the body of a directive and of a mission type, whose heading, layout and page title stay, also when it stands before the body; `partial` with `diagnostics` says "Charter calls this answer partial, not complete." above the body and shows the diagnostics; a mission type with another word keeps its layout and says the word. In `item-page.spec.ts`, red too: the page of a mission type with 0.2.0 lays its steps out, and a directive's text stands under "Directive". Guards: without the member nothing is said; an answer whose kind names no member is shown whole.

Then `artifact-body.ts`, where `bodyMemberOf` is the one place of the rule; `titleOf` in `artifact.page.ts` keeps its name and signature and takes `bodyMemberOf` from `../organisms`. The member in `charter.models.ts`. The fixture port's `packArtifact` answers its body under the member the kind names, with `completeness`; today it says `directive` for every kind. One rule in `docs/architecture.md`, in the same bullet as T001's.

Commit: `fix(web-ui): lay out an item also when its answer says it is complete`.

### T004 - The version (FR-007, FR-008)

`pages/connection-version.spec.ts`. Red: with the service description of 0.2.0 the contract is "as this interface expects", and there is no "Worktree". Guard: with rc.10's, it says for which version the interface was written, and shows the worktree.

`src/app/app.spec.ts` names the version the fixtures answer, so it states the old one and changes with them; `red-proof.md` says so.

Then the constant and its comments, the fixture's versions, README: the release, the jar, the checksums' tag, the version of the interface.

Commit: `docs: name Charter 0.2.0 as the version this interface is for`, type `feat` or `docs` as fits what it changes.

### T005 - Proof

`red-proof.md` in the mission's folder: each test, red on what (unfixed code, or the break for a guard), and the message. Whole web suite and build at each of the four commits; host tests at the end.

## Rules

- Only `owned_files` change, and `red-proof.md`. Strict types, no `any`. Vitest globals, `TestBed`, plain sentence titles, as the existing specs.
- No branch on the version and no new list of kinds in product code.
- No personal data, machine paths, AI model names or mission names in product or test files or in commit messages.
- Never run `playwright install`.

## Definition of Done

- Four product commits, each green by itself, with red proof. Whole suite, host tests and build pass, without a budget warning.

## Review guidance

- Revert each product edit alone: does a test fail for that reason?
- Would a repair that asks the version or lists kinds pass? Would one that asks twice for every `404`?
- Does the fixture say anything Charter 0.2.0 does not?
