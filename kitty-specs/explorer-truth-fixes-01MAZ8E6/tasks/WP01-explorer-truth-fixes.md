---
work_package_id: WP01
title: Explorer truth fixes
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
planning_base_branch: claude/mission-explorer-fixes
merge_target_branch: claude/mission-explorer-fixes
branch_strategy: Planning artifacts for this mission were generated on claude/mission-explorer-fixes. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-explorer-fixes unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
- T004
- T005
phase: Phase 1 - Fixes
history:
- at: '2026-12-28T21:30:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: frontend-freddy
authoritative_surface: web-ui/src/app/features/charter/
create_intent:
- web-ui/src/app/features/charter/charter.routes.spec.ts
- web-ui/src/app/features/charter/pages/registration-shown-file.spec.ts
- web-ui/src/app/features/charter/pages/unfinished-list.spec.ts
- web-ui/src/app/features/charter/pages/unreadable-activations.spec.ts
- web-ui/src/app/features/charter/pages/refused-closures-to-build-on.spec.ts
- web-ui/src/app/features/charter/state/registration-refused-submit.spec.ts
- web-ui/src/app/features/charter/state/paged-list-empty.spec.ts
execution_mode: code_change
owned_files:
- docs/architecture.md
- web-ui/src/app/features/charter/charter.routes.ts
- web-ui/src/app/features/charter/charter.routes.spec.ts
- web-ui/src/app/features/charter/organisms/registration-form.ts
- web-ui/src/app/features/charter/organisms/registration-status.ts
- web-ui/src/app/features/charter/pages/activation.page.ts
- web-ui/src/app/features/charter/pages/activations.page.ts
- web-ui/src/app/features/charter/pages/new-activation.page.ts
- web-ui/src/app/features/charter/pages/pack.page.ts
- web-ui/src/app/features/charter/pages/refused-closures-to-build-on.spec.ts
- web-ui/src/app/features/charter/pages/registration-shown-file.spec.ts
- web-ui/src/app/features/charter/pages/unfinished-list.spec.ts
- web-ui/src/app/features/charter/pages/unreadable-activations.spec.ts
- web-ui/src/app/features/charter/state/activation.state.ts
- web-ui/src/app/features/charter/state/new-activation.state.ts
- web-ui/src/app/features/charter/state/paged-list.ts
- web-ui/src/app/features/charter/state/paged-list-empty.spec.ts
- web-ui/src/app/features/charter/state/registration.state.ts
- web-ui/src/app/features/charter/state/registration-refused-submit.spec.ts
role: implementer
tags: []
task_type: implement
tracker_refs:
- '#24'
- '#27'
- '#28'
---

# Work Package Prompt: WP01 - Explorer truth fixes

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show frontend-freddy` and `spec-kitty charter context --action implement --json`, and work by them.

## Objective

Repair the four defects with the smallest edits, each in its own commit with its tests and its line in `docs/architecture.md`. Read `spec.md`, `plan.md`, `research.md`, `AGENT.md`, `web-ui/AGENTS.md` and the files you own.

## Branch Strategy

Work in the workspace that `spec-kitty agent action implement WP01` names. Planning base and merge target: `claude/mission-explorer-fixes`.

## Subtasks

### T001 - #24, FR-001 and FR-002

- `registration-form.ts`: make `file` a `linkedSignal` whose source is `via` and whose value starts again at `null`. A comment says why: the field is made anew, empty.
- `registration.state.ts`: the request stream also takes `null`, for "nothing to follow": `switchMap` answers it with `EMPTY`. In `submit()`, the refusing branch sends `null` first, directly under its `if`. Leave every other line of `submit()` alone: an open branch changes them.
- Tests on the page, for every other source: choose an archive, switch away and back. The new field holds no file, neither Preview nor Register is offered, clicking them sends nothing. Then choose another archive: exactly that file is sent. Choosing the source already chosen keeps the file.
- Tests on the state: follow a registration, once waiting for acceptance, once in the middle of a status read and once between two reads; submit one under a pack whose revision cannot be read; let the earlier answer arrive late and time pass. The refusal still shows, and no further status read is made. Take what `inHand()` holds right after the refusal, and check later that it is still that same object; pin neither its words nor its members, because an open branch changes both.
- `docs/architecture.md`: in "Registration is followed", without touching its first line, say that a request the page refuses to send ends following as well.

### T002 - #27, FR-003 and FR-004

- The create page's path is `activations/-/new`. A comment says why no id reaches it. Both links follow (`activations.page.ts`, `registration-status.ts`).
- Tests with the real routes (`provideRouter(CHARTER_ROUTES, withComponentInputBinding())` as the app configures it) and `RouterTestingHarness`: `/activations/new` shows the activation `new` and asks Charter for it; following the row's link in the list does the same; the "New activation" link shows the create page; creating the id `new` lands on the activation; the ids `-`, `new` and `-/new` given to the router as one segment all reach the activation page, and the artefact page of the activation `-` with the kind `new` still opens. The link in a finished registration leads to the create page.
- `docs/architecture.md`: a bullet of its own directly before "Feature boundaries", saying that a fixed path never takes the place of an id Charter gives. Do not edit "Feature boundaries": an open branch adds a line after it.

### T003 - #28, FR-005 and FR-006

- `paged-list.ts`: one place decides whether the list is empty, from the items so far and whether the last answer says there is a next page (`hasNextPage`, with or without a cursor). It is used after the first page and after each later one. Never use the live cursor signal for it: that is cleared while the list is read again. Keep `emptyWhenNone` working.
- `pack.page.ts` and `activation.page.ts`: while the list is ready and holds no item, show "Charter has listed nothing so far, and has more." in place of the table. "Load more" and the state of a later page stay as they are.
- Tests on the state: an empty first page with a next page is ready and has more; loading makes the list ready with the items (check the status too: the data alone is right without the fix); a last page without items after only empty pages is empty; an empty first page without a next page is empty; nothing is read until `loadMore()` is called; a later page that is refused leaves the list not empty and can be asked for again; reading the list again starts by the same rule; a next page without a cursor is not empty and offers nothing.
- Tests on both pages, by one table of cases: the page does not say it is empty, says there is more, and one press of "Load more" shows the item; an empty page without a next one says it is empty and offers nothing.
- `docs/architecture.md`: a bullet on lists that Charter pages, directly before "Every view has five states".

### T004 - FR-007 and FR-008

- `activation.state.ts`: the list of activations is empty only when it has neither items nor unreadable ones. `activations.page.ts`: the table shows only when there are rows. The sentence about unreadable ones stays as it is.
- Tests on the page: two unreadable and no item says that two could not be read, does not say that there are none and shows no table; with one readable as well, both the row and the sentence show; none of either says that there is none.
- `new-activation.state.ts` and `new-activation.page.ts` do as the offering page: refused closures keep the answer from being empty and show above the choice of packs, which shows only when there are packs. Tests: no pack and a refused closure; packs and a refused closure; neither. Leave the registration files alone.
- `docs/architecture.md`: extend the bullet of T003, so that an answer with unreadable activations or refused closures is not empty either.

### T005 - Proof

For each commit: with only the new tests in place, run them and keep the failure messages; every one that NFR-001 names must fail on the assertion it is about. List the tests that pass already as guards (ids `-` and `-/new`, the links to the create page, only empty pages ending empty, nothing read before `loadMore()`, and the like) and prove each by reverting or breaking the edit it guards after the fix. Then run the whole suite and the build.

The merge with the open branches, the edit in the axe list and the axe check of the new list state (NFR-003) belong to the landing check, which the orchestrator runs after consolidation.

## Rules

- Only `owned_files` change. Existing specs and the fixture adapter stay as they are; tests override the adapter's answers.
- Follow the existing specs: Vitest globals, `TestBed`, `FixtureCharterPort`, plain sentence titles that say the behaviour. Strict types, no `any`. No real waiting: a zero-delay turn, or fake timers restored in `afterEach`.
- Wait until what Charter holds is known by looping until `state.canSubmit()`, never through `state.offering`: an open branch removes it. That branch also sends nothing while it reads again, so put a positive control before the refusal. Never count the reads of the offering or of packs.
- Every "nothing happens" check has a positive control on the same set-up.
- No personal data, machine paths, issue numbers, AI model names or mission names in product or test files.

## Definition of Done

- Four commits, in the order of the subtasks, each green by itself, with red proof. Whole suite, host tests and build pass, without a budget warning.

## Review guidance

- Revert each product edit alone: does a test fail for that reason? Look for a "nothing sent" check that would pass with a dead button.
