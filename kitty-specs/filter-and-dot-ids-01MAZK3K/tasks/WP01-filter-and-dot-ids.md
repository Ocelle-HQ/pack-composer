---
work_package_id: WP01
title: Filter agreement and ids with a dot
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- FR-004
- FR-005
planning_base_branch: claude/mission-filter-and-dot-ids
merge_target_branch: claude/mission-filter-and-dot-ids
branch_strategy: Planning artifacts for this mission were generated on claude/mission-filter-and-dot-ids. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-filter-and-dot-ids unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
phase: Phase 1 - Fixes
history:
- at: '2026-12-29T00:35:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: implementer-ivan
authoritative_surface: web-ui/src/app/features/charter/
create_intent:
- web-ui/src/app/features/charter/pages/state-filter.spec.ts
- host/test/page-addresses.test.mjs
execution_mode: code_change
owned_files:
- docs/architecture.md
- host/src/server.mjs
- host/test/page-addresses.test.mjs
- web-ui/src/app/features/charter/pages/activation.page.ts
- web-ui/src/app/features/charter/pages/state-filter.spec.ts
- web-ui/src/app/features/charter/state/activation.state.ts
role: implementer
tags: []
task_type: implement
tracker_refs:
- '#31'
- '#32'
---

# Work Package Prompt: WP01 - Filter agreement and ids with a dot

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show implementer-ivan` and `spec-kitty charter context --action implement --json`, and work by them.

## Objective

Repair both defects with the smallest edits, each in its own commit with its tests and its line in `docs/architecture.md`. Read `spec.md`, `plan.md`, `research.md`, `AGENT.md`, `web-ui/AGENTS.md` and the files you own.

## Branch Strategy

Work in the workspace that `spec-kitty agent action implement WP01` names. Planning base and merge target: `claude/mission-filter-and-dot-ids`.

## Subtasks

### T001 - #31, FR-001 and FR-002

- `activation.state.ts`: a computed list of the states the filter offers: those of Charter's summary in its order, then the chosen one when it is set and not among them. `summaryEntries` stays as it is; the strip of counts keeps using it.
- `activation.page.ts`: the State select lists these. Leave everything from the effective table on alone: an open branch changes it.
- Tests on the page (`state-filter.spec.ts`), with a port that answers the filtered list by the filter and the summary by what the test sets. For each of: a change made on the page after which the summary leaves the state out; "Read again" with the same; a refused and an unavailable summary on a new read. Check that the select shows the chosen state, that it equals the state of the last request for the list, that the strip shows no count for it, and that choosing "every state" lifts the filter in the select and in the request, after which the option is gone. Choose as a person does: picking the option already shown sends no `change`, so the test must first see the chosen state in the select; setting the value and sending the event regardless passes on the unfixed code. Let each read settle before the next step.
- Also: another state is chosen instead; Charter names the state again (once in the list, at Charter's place); Charter counts it as 0 (once in the list, with Charter's count in the strip); another activation is opened (checked while its summary is still being read, and after).
- `docs/architecture.md`: a bullet directly after "No composition in the frontend".

### T002 - #32, FR-003 to FR-005

- `server.mjs`: in `serveStatic`, the test for a missing asset lets the shape of a page address through, as the plan says: tested on `url.pathname`, not on the decoded path, with parts of any character but `/` (do not reuse `SEGMENT` of `operations.mjs`, which lacks `@` and `:`). An encoded slash or backslash, in either case, is left out of the new rule only: `/packs/a%2Fb` keeps its answer. A comment names `charter.routes.ts`. The lookup of the file, the root check and all other checks stay where they are.
- Tests (`page-addresses.test.mjs`) with a host of their own over a folder laid out as the production build is: scripts at the top, fonts in `media/`. Page: both kinds of two-part address and both of four parts, with a dot, ending like a file name, with a query, with a slash at the end, by GET and HEAD; ids such as `a@1.0`, `a:b.c`, `..foo`, `a%2eb`. 404 `host_not_found`: a missing file at the top, in `media/`, in `assets/`, and below `packs` and `activations` where no page is. As before: climbing, encoded separators (either case, in short and long addresses, also `/packs/a%2Fk%2Fx.js`, three parts once decoded), broken escapes. A real file is still served.
- `docs/architecture.md`: in the host's list, extend the point on serving; add no line elsewhere.

### T003 - Proof

For each commit: with only the new tests in place, run them and keep the failure messages in `red-proof.md`; every one that NFR-001 names must fail on the assertion it is about. List the tests that pass already as guards and prove each by a break of the fixed code. Then run the whole suite, the host tests and the build. Look at #31 in Chromium with fixture answers: the state leaves the summary, comes back at another place, and the summary is refused; compare select and request each time and choose "every state" by the keyboard. Look at #32 through the real host over the production build with a stand-in for Charter.

The merge with the open branches belongs to the landing check.

## Rules

- Only `owned_files` change, and `red-proof.md` in the mission's folder. Existing specs and the fixture adapter stay as they are.
- Follow the existing specs: Vitest globals, `TestBed`, `FixtureCharterPort`, plain sentence titles. Strict types, no `any`. No real waiting.
- Every "nothing happens" check has a positive control on the same set-up.
- No personal data, machine paths, issue numbers, AI model names or mission names in product or test files.
- `npx playwright install` is never run; Chromium is there already.

## Definition of Done

- Two commits, in the order of the subtasks, each green by itself, with red proof. Whole suite, host tests and build pass, without a budget warning.

## Review guidance

- Revert each product edit alone: does a test fail for that reason?
- Would the filter tests pass if the select merely looked right while the request differed, or the other way round?
- Does any address answer differently from before, other than the page addresses with a dot?
