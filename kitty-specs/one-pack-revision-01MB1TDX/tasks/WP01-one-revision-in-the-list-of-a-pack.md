---
work_package_id: WP01
title: One revision in the list of a pack
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- FR-004
- FR-005
planning_base_branch: claude/mission-one-pack-revision
merge_target_branch: claude/mission-one-pack-revision
branch_strategy: Planning artifacts for this mission were generated on claude/mission-one-pack-revision. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-one-pack-revision unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
phase: Phase 1 - Fixes
history: []
agent_profile: implementer-ivan
authoritative_surface: web-ui/src/app/features/charter/
create_intent:
- web-ui/src/app/features/charter/data-access/fingerprint.spec.ts
- web-ui/src/app/features/charter/pages/pack-replaced.spec.ts
execution_mode: code_change
owned_files:
- docs/architecture.md
- web-ui/src/app/features/charter/data-access/charter-http.adapter.ts
- web-ui/src/app/features/charter/data-access/fingerprint.spec.ts
- web-ui/src/app/features/charter/data-access/result.ts
- web-ui/src/app/features/charter/organisms/later-page.ts
- web-ui/src/app/features/charter/pages/pack-replaced.spec.ts
- web-ui/src/app/features/charter/state/pack.state.ts
- web-ui/src/app/features/charter/state/paged-list.ts
role: implementer
tags: []
task_type: implement
tracker_refs:
- '#79'
---

# Work Package Prompt: WP01 - One revision in the list of a pack

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show implementer-ivan` and `spec-kitty charter context --action implement --json`, and work by them.

## Objective

Make the repair as `plan.md` describes it. Read `spec.md`, `plan.md`, `research.md`, `AGENT.md`, `web-ui/AGENTS.md` and the files you own.

## Subtasks

### T001 - The fingerprint

- `Ok.fingerprint`, taken by the adapter from `Charter-Source-Fingerprint`. Nothing uses it yet.
- `fingerprint.spec.ts`: it is handed on when sent, and absent otherwise.

### T002 - The list, FR-001 to FR-005

- `paged-list.ts`, `pack.state.ts` and `later-page.ts` as in the plan, with the lines in `docs/architecture.md`.
- `pack-replaced.spec.ts`, on the page, through the real adapter, against a stand-in that holds packs with a revision each and a fingerprint over all of them. Red:
  - the pack is replaced: no row is added, the sentence (seen and said) and the one button, the old facts still above;
  - the button: list, then facts, presets and document of the new revision, the focus on the first new row, then "Load more" to the end;
  - replaced again before the button is pressed, and again after it;
  - a list read again in several parts, replaced between two of them;
  - the pack is replaced between the facts and the first page, in both orders;
  - the question about the revision is not answered, and refused: no row, the reason, and the same place asked for again;
  - the fingerprint is missing, from both reads or from one, and the pack is replaced;
  - another filter is chosen while the revision is asked for: the late page is dropped.
  Guards, each proved by a break: nothing changed, with the exact requests; another pack changed, once, several times, between the facts and the first page, and between a page and the question about the revision; the facts still under way when the first page comes, with no second read; another pack opened on the same page, with an equal fingerprint; the pack replaced and put back; the fingerprint is missing and nothing changed; a filter chosen while the sentence stands; a list of one page, with no second read of the pack.

### T003 - Proof

With only the new tests in place on T001, keep the failure messages in `red-proof.md`. Prove each guard by a break of the fixed code. Then run the whole suite, the host tests and the build.

Chromium, axe and the merge with the open branches belong to the landing check.

## Rules

- Only `owned_files` change, and `red-proof.md` in the mission's folder. Other specs and the fixture adapter stay as they are.
- Follow the existing specs: Vitest globals, `TestBed`, plain sentence titles. Strict types, no `any`. No real waiting.
- No personal data, machine paths, issue numbers, AI model names or mission names in product or test files, or in a commit.
- `npx playwright install` is never run.

## Definition of Done

- Two commits, each green by itself, with red proof. Whole suite, host tests and build pass, without a budget warning.

## Review guidance

- Revert each part of the fix alone: does a test fail for that reason?
- Is there an order of answers, replacements and presses that mixes two revisions, speaks of a change that did not happen, or asks Charter without end?
- Is each sentence on the page true in each state it is shown in?
