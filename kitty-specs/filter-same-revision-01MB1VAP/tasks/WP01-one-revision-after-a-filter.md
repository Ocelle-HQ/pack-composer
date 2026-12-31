---
work_package_id: WP01
title: One revision after a filter
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- FR-004
- FR-005
- FR-006
- FR-007
planning_base_branch: claude/mission-filter-same-revision
merge_target_branch: claude/mission-filter-same-revision
branch_strategy: Planning artifacts for this mission were generated on claude/mission-filter-same-revision. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-filter-same-revision unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
phase: Phase 1 - Fixes
history: []
agent_profile: frontend-freddy
authoritative_surface: web-ui/src/app/features/charter/
create_intent:
- web-ui/src/app/features/charter/organisms/changed-note.ts
- web-ui/src/app/features/charter/pages/filter-after-change.spec.ts
- web-ui/src/app/features/charter/state/may-differ.ts
execution_mode: code_change
owned_files:
- docs/architecture.md
- web-ui/src/app/features/charter/organisms/changed-note.ts
- web-ui/src/app/features/charter/organisms/index.ts
- web-ui/src/app/features/charter/pages/activation.page.ts
- web-ui/src/app/features/charter/pages/filter-after-change.spec.ts
- web-ui/src/app/features/charter/pages/pack.page.ts
- web-ui/src/app/features/charter/state/activation.state.ts
- web-ui/src/app/features/charter/state/may-differ.ts
- web-ui/src/app/features/charter/state/pack.state.ts
- web-ui/src/app/features/charter/state/paged-list.ts
role: implementer
tags: []
task_type: implement
tracker_refs:
- '#82'
---

# Work Package Prompt: WP01 - One revision after a filter

## Do This First: Load Agent Profile

Stop and report unless the base has `Ok.fingerprint` and the check `follow` in `state/pack.state.ts`; bring the branch up to date with it first.

Run `spec-kitty agent profile show frontend-freddy` and `spec-kitty charter context --action implement --json`, and work by them.

## Objective

Make the repair as `plan.md` describes it. Read `spec.md`, `plan.md`, `research.md`, `AGENT.md`, `web-ui/AGENTS.md`, `docs/architecture.md` and the files you own.

## Subtasks

### T001 - The tests

`filter-after-change.spec.ts`, on the pages, through the real adapter, against a stand-in for Charter that holds packs with a revision each, an activation with its revision and packs, and a source fingerprint over all packs. Red on the unfixed code, for a pack and an activation unless named:

- changed, then a kind is chosen (on an activation also a state): new rows, old facts, the sentence seen and said once between filter and list, one button;
- the same with a list of one page, of several, and an empty one (pack);
- a pack of the activation is replaced, the activation is not;
- the first load: the pack, or the activation, is changed between facts and list, in both orders; the same while the button's reads are under way; and after "Read the list again", between the new rows and the facts;
- on an activation, when the page opens: only the stored document is newer than summary and list; only the summary is older than document and list;
- "Read the list again" failed, then another kind is chosen: new rows, old facts, the note;
- another filter while the note stands: it stays, and is not said again;
- the sentence below the list and this note together, ended by either button;
- another pack or activation opened on the same page while the note stands: it is gone, also when the check of the first one comes late;
- another pack is changed while the button's reads are under way: the sentence does not come back in between;
- the button: everything around and the list of the new revision, the note gone, the focus on the frame of the list; while Charter is asked, button and focus stay and "Reading Charter again…" stands for the sentence;
- changed again while the button's reads are under way: the note stays and is said again, one more press ends it;
- after the press the facts, or the list, cannot be read: note, button and focus stay, and a press once Charter answers ends it;
- the revision of the pack cannot be found out: unanswered, and refused;
- the source fingerprint is missing and the pack was replaced.

Guards, each proved by a break of the fixed code:

- the focus stays on the filter, which is the same element as before;
- nothing changed: the exact requests of a filter, and no note;
- the facts and the check fail when the page opens, then the facts are read by their own button: no note;
- a write while the list cannot be read afterwards, and a filter chosen during a write: no note;
- another pack changed, then a filter: no note;
- a choice of packs that is not saved is still there after a filter, and the write that follows names the old entity tag;
- after a write, after "Read again" at the top and after a list that starts over, with the answers in each order: no note at any moment;
- the pack replaced and put back.

Counted on the fixed code: another pack changed, then a filter: one request for the pack more, and none for the next filter. Facts that are refused: no request for the pack beside their own.

### T002 - The repair

As in the plan, with the lines in `docs/architecture.md`.

### T003 - Proof

With only the new tests in place, keep the failure messages in `red-proof.md`. Prove each guard by a break. Then run the whole suite, the host tests and the build.

Chromium, axe and the merge with the open branches belong to the landing check.

## Rules

- Only `owned_files` change, and `red-proof.md` in the mission's folder. Other specs and the fixture adapter stay as they are. If an existing test fails, stop and report; do not change it.
- Follow the existing specs: Vitest globals, `TestBed`, plain sentence titles. Strict types, no `any`. No real waiting.
- No personal data, machine paths, issue numbers, AI model names or mission names in product or test files, or in a commit.
- `npx playwright install` is never run.

## Definition of Done

- One commit, green by itself, with red proof. Whole suite, host tests and build pass, without a budget warning.

## Review guidance

- Revert each part of the fix alone: does a test fail for that reason?
- Is there an order of answers, changes and presses in which list and facts differ without the note, the note speaks of a change that did not happen, or a press cannot end it?
- Is the sentence true in each state it is shown in?
