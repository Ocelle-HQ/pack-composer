---
work_package_id: WP01
title: Charter behaviour specs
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
- FR-009
- FR-010
planning_base_branch: claude/mission-16-test-gaps
merge_target_branch: claude/mission-16-test-gaps
branch_strategy: Planning artifacts for this mission were generated on claude/mission-16-test-gaps. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-16-test-gaps unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
- T004
- T005
- T006
- T007
phase: Phase 1 - Tests
history:
- at: '2026-12-28T18:30:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: frontend-freddy
authoritative_surface: web-ui/src/app/features/charter/
create_intent:
- web-ui/src/app/features/charter/state/paged-list.spec.ts
- web-ui/src/app/features/charter/state/registration-following.spec.ts
- web-ui/src/app/features/charter/organisms/pack-chooser.spec.ts
- web-ui/src/app/features/charter/organisms/registration-form.spec.ts
- web-ui/src/app/features/charter/pages/new-activation.page.spec.ts
- web-ui/src/app/features/charter/pages/activation-delete.spec.ts
- web-ui/src/app/features/charter/pages/load-more.spec.ts
execution_mode: code_change
owned_files:
- web-ui/src/app/features/charter/state/paged-list.spec.ts
- web-ui/src/app/features/charter/state/registration-following.spec.ts
- web-ui/src/app/features/charter/organisms/pack-chooser.spec.ts
- web-ui/src/app/features/charter/organisms/registration-form.spec.ts
- web-ui/src/app/features/charter/pages/new-activation.page.spec.ts
- web-ui/src/app/features/charter/pages/activation-delete.spec.ts
- web-ui/src/app/features/charter/pages/load-more.spec.ts
role: implementer
tags: []
task_type: implement
tracker_refs: []
---

# Work Package Prompt: WP01 - Charter behaviour specs

## ⚡ Do This First: Load Agent Profile

Use the `/spk-charter-profile-load` skill (or `spec-kitty agent profile show frontend-freddy`) to load the profile `frontend-freddy`, role implementer, and behave by it before reading on.

## Objective

Seven new spec files that fail when a behaviour in FR-001 to FR-010 breaks. Read `spec.md`, `research.md` (its decisions and traps bind you), `AGENT.md`, `web-ui/AGENTS.md`, the existing specs under `features/charter/`, and the code under test.

## Branch Strategy

Work in the workspace that `spec-kitty agent action implement WP01` names. Planning base and merge target: `claude/mission-16-test-gaps`.

## Subtasks

### T001 - `state/paged-list.spec.ts` (FR-001, FR-002, FR-003)

Create `pagedList` with `TestBed.runInInjectionContext`, params from a signal, run effects with `TestBed.tick()`. `load` records `(params, cursor)` and returns a promise the test resolves by hand, so answers can arrive in any order.

- Loading more asks with Charter's cursor and the same params, and gives the exact row order; a second further page uses the *new* cursor; after the last page `hasMore` is false and `loadMore()` asks nothing.
- While a later page is being read, `hasMore` is false and `loadMore()` asks nothing more.
- After a filter change, each of these arriving **after** the new first page changes neither rows, cursor nor `moreView`: the old first page; an old later page; an old later page's refusal. Prove the cursor by loading more afterwards and looking at what was asked.
- The same for a later page in flight when the list is reloaded with the same params (rows must not be doubled).
- A refused later page: `moreView` is `refused` with Charter's problem, `view` stays `ready` with its rows, `hasMore` stays true; asking again sends the same cursor, appends once and clears `moreView`.
- Cover both paging member names (`page` and `pageInfo`), once each, within the tests above.
- Do not pin: an empty first page that has a next cursor (reported defect).

And in `pages/load-more.spec.ts`: on the activation page and on the pack page, a refused later page shows Charter's code beside the rows already read, and the frame's retry asks for the same page again and shows its rows. Check the code's text and the rows, not the layout of the problem.

### T002 - `organisms/pack-chooser.spec.ts` (FR-004, FR-005)

Drive checkboxes and the button; check what `choose` emits and whether the button is disabled.

- Stored order, Charter's order and click order all differ; include a stored pack the offering does not list. Emitted: stored ones first in stored order (the unlisted one kept), then the added ones in Charter's order.
- Removing one stored pack emits the others in stored order.
- Swapping a stored pack for another (same count) enables the button.
- Unchanged: the button is disabled. A change enables it; undoing the change disables it again (remove and re-add a *stored* pack, so a "touched" flag fails).
- With `allowUnchanged`: an untouched non-empty choice can be submitted; an empty one cannot.

### T003 - `organisms/registration-form.spec.ts` (FR-006, FR-007)

Drive the DOM: radios, inputs found by their label text, the file input (define `files` on the element, then dispatch `change`). Check the `register` output and both buttons.

- For each source start from a **complete** form where both buttons are enabled and the emitted request is right, then blank one required field at a time (text fields: empty, and only spaces; the file: none chosen) and see both buttons disabled. Fields: archive - pack id, file; git - pack id, URL, ref; https archive - pack id, URL; filesystem - pack id, path.
- A file Charter does not take (`pack.tar`) offers nothing.
- Empty and blank commit or digest: the emitted source has no such member. Use `toStrictEqual` (`toEqual` ignores `undefined`). Filled: sent, trimmed. Other values are trimmed too.
- Preview emits `dryRun: true`, Register `dryRun: false`.
- After switching from git to https archive, the emitted source carries no `ref` or `commit`.
- Do not pin what happens to a chosen file after switching source and back (reported defect).

### T004 - `state/registration-following.spec.ts` (FR-008)

On `RegistrationState` only: the page offers no second registration while following. Fake timers, as in the "follows a registration from 202 to its end" test. Before submitting, wait until `state.canSubmit()` is true. Override the port so each request gets its own registration id and the test resolves chosen answers by hand. Use pack ids Charter does not hold.

Submit A, then B, with A (1) not yet accepted, (2) between status reads, (3) in the middle of a status read. In each:

- B's request is sent at once, before anything about A ends.
- A's id is never read after that; B's is, and B reaches its end.
- In stages 1 and 3 (in stage 2 no answer is pending): A's late answer, released **after** B's own answer, never changes `inHand`; check on `packId`, `following` and `result`.
- Control: before B is submitted, A really is at the stage named.

Do not check notes, labels or whole objects; do not count reads of the offering or packs; do not pin the poll interval (advance generously); do not touch the blocked submission for an unreadable revision.

### T005 - `pages/new-activation.page.spec.ts` (FR-009)

Render the page with stub routes for `activations/:activationId` and `activations`; read `TestBed.inject(Router).url`. `provideRouter([])` matches nothing, so register the stubs.

- Id left empty, and only spaces: `createActivation` is called with `undefined` as id and the chosen packs; the URL becomes `/activations/<the id Charter answered>`.
- A typed id is sent trimmed; the port answers a *different* id and the URL uses Charter's.
- Refused, and unavailable: the write was sent, its outcome shows (check Charter's code or detail, or that the page says Charter could not be reached; not the layout), and the URL is unchanged.
- Do not pin the id `new` (reported defect).

### T006 - `pages/activation-delete.spec.ts` (FR-010)

Render `ActivationPage` with stub routes, starting at `/activations/my-project`. The confirm dialog renders in `document.body`: look for `[role="alertdialog"]` there and leave nothing behind after each test.

- Delete opens the dialog and nothing is sent. Cancel sends nothing and the URL stays; confirming then does send (control).
- Confirming sends `deleteActivation` with the activation and the entity tag the page read; while the answer is pending the URL is unchanged; on success it becomes `/activations`.
- Refused with 412, and unavailable: sent once, the outcome shows, the URL stays.
- Another successful write (for example select) does not leave the page.

### T007 - Mutation list and proof

See Proof. Include at least: both generation guards separately; append replaced, prepended, and cursor reused; refusal clearing rows or cursor; `kept`/`added` swapped, click order, offering order for all; a pack-choice comparison by count only; each required-field guard; each optional-field condition; missing trims; outer `switchMap` to `mergeMap`, `concatMap` and `exhaustMap`; blank id sent; navigation to the typed id; navigation on failure; delete without confirmation; delete navigating before the answer or on refusal.

## Rules for every test

- Only the files in `owned_files` change. Never edit product code, the fixture adapter or another spec, not even for a moment: mutations happen in the runner's private copies.
- Follow the existing specs: Vitest globals, `TestBed`, `FixtureCharterPort` with overridden answers, two-space indent, single quotes, plain sentence titles that say the behaviour. Strict types, no `any`.
- No real-time waits. A zero-delay turn of the event loop is allowed; polling uses `vi.useFakeTimers()` with `vi.useRealTimers()` in a `finally` or `afterEach`.
- Every "nothing happens" check has a positive control on the same fixture.
- Keep it small: share a set-up function inside a file, use `it.each` for variants, no new helper files. Comment only what the code cannot say.
- If a test shows a defect in the product, do not bend the test and do not pin the defect: leave that check out and report it.
- No personal data, machine-local paths, issue numbers, AI model names or mission names in the test files.

## Proof

Write the mutation list to the scratch path the orchestrator gives you (it is stored with the mission afterwards). Format (read the head of `mutate.py`); `specs` lists **every** spec file of this package:

```json
{"specs": ["features/charter/state/paged-list.spec.ts"], "mutations": [
{"id": "M01", "why": "later page replaces the rows", "file": "features/charter/state/paged-list.ts", "find": "exact text occurring once", "replace": "...", "spec": "features/charter/state/paged-list.spec.ts", "red": ["part of one test's full name"]}
]}
```

- At least one mutation per test, and one per independent guard or clause of a requirement. Choose the plausible wrong implementation, not one that merely crashes. It must compile. Only an assertion counts as red, so check that a thing exists before using it.
- Titles are unique: put the variant in each `it.each` title. `"harmless": true` is only for restyling.
- The run must report 0 problems: `python3 kitty-specs/charter-test-gaps-01MAYYAM/mutation/mutate.py web-ui <scratch>/mut <list>`. It checks that specs are green unmutated, that each named test goes red by an assertion, and that no test was never red. Read each failure message: it must be about the behaviour.
- Then, from `web-ui/`: `npm test -- --watch=false` and `npm run build` pass, and `git status --short` shows only owned files.

## Definition of Done

- The seven files exist, all bullets above are covered, the runner reports 0 problems, the full suite and the build pass.

## Review guidance

- For each requirement, name a wrong implementation the tests would miss; try it with the runner.
- Check that nothing listed under "do not pin" is pinned, and that a change to index matching, Retry-After or re-reading revisions would leave these tests green.
