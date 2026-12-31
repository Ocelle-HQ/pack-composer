---
work_package_id: WP01
title: Only what Charter answered
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- FR-004
- FR-005
planning_base_branch: claude/mission-mission-type-page
merge_target_branch: claude/mission-mission-type-page
branch_strategy: Planning artifacts for this mission were generated on claude/mission-mission-type-page. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-mission-type-page unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
phase: Phase 1 - Fix
history:
- at: '2026-12-29T01:35:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: implementer-ivan
authoritative_surface: web-ui/src/app/features/charter/
create_intent:
- web-ui/src/app/features/charter/pages/effective-artifact.page.spec.ts
execution_mode: code_change
owned_files:
- docs/architecture.md
- web-ui/src/app/features/charter/data-access/charter.models.ts
- web-ui/src/app/features/charter/pages/effective-artifact.page.ts
- web-ui/src/app/features/charter/pages/effective-artifact.page.spec.ts
- web-ui/src/app/features/charter/testing/fixture-charter-port.ts
role: implementer
tags: []
task_type: implement
tracker_refs:
- '#35'
---

# Work Package Prompt: WP01 - Only what Charter answered

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show implementer-ivan` and `spec-kitty charter context --action implement --json`, and work by them.

## Objective

Repair the page with the smallest edits, in one product commit with its tests and its line in `docs/architecture.md`. Read `spec.md`, `plan.md`, `research.md`, `AGENT.md`, `web-ui/AGENTS.md` and the files you own.

## Branch Strategy

Work in the workspace that `spec-kitty agent action implement WP01` names. Merge target: `claude/mission-mission-type-page`.

## Subtasks

### T001 - Tests first (FR-001 to FR-004)

`effective-artifact.page.spec.ts`, on the page, with `FixtureCharterPort`. Read the rows as pairs of `dt` and `dd` of the `dl` inside the page's `header` (the body below has lists of its own), and compare the whole list, so an added or lost row fails. One test for each fault, so each is seen failing by itself.

Red on the unfixed code:

- Mission type `software-dev`, one test each: the rows are exactly "From pack: foundation"; there is no badge (`app-tone-badge`); the link's `href` is `/packs/foundation/mission_type/software-dev`; the line above the heading is "mission_type under my-project"; with a body without a title, the heading is the id from the address.
- Asset, answered as in `research.md`: the rows are exactly From pack, Policy, Revision, Governance fingerprint.
- A directive with a partial answer (`state`, `required` false and `revision` there; `reason`, `policy` and `governanceFingerprint` not): the rows are exactly State, From pack, "Required: no", Revision. No kind of today's Charter answers so, and the test says it: it fails a repair that lists kinds instead of looking at the answer.
- The fixture port without overrides: the page of `software-dev` shows the mission type; another mission type is refused with `404 mission_type_not_found`.

Guards, green before and after, each proved by a break: a complete directive shows all its rows in order with Charter's words, "Required: no", and the right link; an agent profile says "Required: yes" and has no Enforcement row; a mission type's heading is the title of its body, and its steps are shown.

The same file must run before and after the repair. So the answers are constants of the spec file, shaped as Charter sends them and typed `unknown`, with one commented cast where they are given to the port; the types on `main` do not admit them. Keep the messages of the run on the unfixed code.

### T002 - The repair

- `effective-artifact.page.ts`: link, heading and context line as the plan says; each row inside an `@if` on its own member; "Required" whenever the member is there. No dash for an absent value. Leave the lines above `<app-charter-view-frame` alone: an open branch adds some there. The comment of the class says what the page shows now.
- `charter.models.ts`: `EffectiveArtifactDetail` as the plan says, with a comment on which kinds leave out what. `EffectiveArtifact` stays.
- `fixture-charter-port.ts`: a mission type as Charter answers it under an activation, as the entry `effectiveMissionType` of `FIXTURES`, directly before `effective` (the name `missionType` is taken by an open branch, and the clash would only show when the merged tree is compiled); `effectiveArtifact` and `effectiveBody` answer it for `mission_type/software-dev`; any other mission type is refused with 404 `mission_type_not_found`. The list `effective` stays. Add nothing at the end of `FIXTURES`: an open branch does.
- `docs/architecture.md`: one bullet directly after "Rules the code keeps:", before "A port never throws": **Not answered is not "no".** What Charter leaves out of an answer is left out of the page; it is never shown as "no", a dash or an empty value. Name the read of a mission type and of an asset under an activation as the cases.

### T003 - Proof

Write `red-proof.md` in the mission's folder: each test, red on what (unfixed code, or the break for a guard), and the message. Show what the compiler says to the old template with the new types: it catches `activationId`, the two uses of `artifactId` and the badge's label. The rest (required, reason, policy, revision, fingerprint) only tests hold; revert each of these alone and see a test fail. Then run the whole suite, the host tests and the build.

## Rules

- Only `owned_files` change, and `red-proof.md`. Existing specs stay as they are.
- Follow the existing specs: Vitest globals, `TestBed`, plain sentence titles. Strict types, no `any`.
- No personal data, machine paths, issue numbers, AI model names or mission names in product or test files.
- Never run `playwright install`.

## Definition of Done

- One product commit, green, with red proof. Whole suite, host tests and build pass, without a budget warning.

## Review guidance

- Revert each product edit alone: does a test, or the compiler, fail for that reason?
- Is a row lost that Charter answered, for any kind?
- Does the fixture say anything Charter does not?
