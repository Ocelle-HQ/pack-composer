# Implementation Plan: Explorer truth fixes

**Branch**: `claude/mission-explorer-fixes` | **Date**: 2026-12-28 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/explorer-truth-fixes-01MAZ8E6/spec.md`

## Summary

Four small repairs in the Charter feature of the web UI, each with tests that fail first: the registration form forgets a chosen archive when its field goes; the create page moves to an address no activation id can take; a paged list is empty only when Charter has nothing more; the list of activations is empty only when Charter also reports none it could not read, and "New activation" shows the closures Charter refuses.

## Technical Context

**Language/Version**: TypeScript 6.0, Angular 22.1
**Primary Dependencies**: none added; Angular signals, RxJS 7.8
**Storage**: N/A
**Testing**: Vitest 4 through `ng test`, jsdom, Angular `TestBed` and router; the open axe change adds browser checks, run on the merged tree
**Target Platform**: browser UI
**Project Type**: web
**Performance Goals**: no further read is made without the person asking
**Constraints**: small edits that merge with the three open branches; tests in new files
**Scale/Scope**: 11 product files, 1 document, 7 new spec files

## Charter Check

- PC-003 unavailable is never empty: the list repair closes a gap in it.
- PC-004 never write unseen: the form repair closes a gap in it.
- PC-006 layers: kept; state stays in `state/`, wording in `pages/`.
- PC-009, PC-010: red-first tests; `docs/architecture.md` in the same commits.
- PC-014: the orchestrator's brief leaves the look of the repairs to the mission. The address, the new meaning of `/activations/new` and one sentence are the visible choices; the pull request text names all three.

No violations.

## Design

| Issue | Change | Not chosen |
|---|---|---|
| #24 file | `file` is a `linkedSignal` on the source, back to none when the source changes | Hiding the field instead of removing it: larger, and other fields are removed too |
| #24 following | `submit()` sends "nothing to follow" through the request stream, whose `switchMap` ends the earlier following | Returning early while busy: a new request must win over an old one |
| #27 | Route `activations/-/new`; both links follow. An id fills one segment, so none reaches it, and the Activations entry of the navigation stays marked | `activations/<word>`: shadows another id. `new-activation`: loses the mark in the navigation. A redirect from the old address: that is the activation `new` |
| #28 state | Whether a list is empty is computed from all items so far and whether the last answer says there is a next page, after the first and after each later page | Reading on by itself: never without the person asking |
| #28 pages | With no item yet, both pages say that Charter has listed nothing so far and has more, in place of a table without rows | An empty table above "Load more" |
| FR-007 | The list is empty only without unreadable activations; the table shows only with rows | A new wording: the page's own sentence already says it |
| FR-008 | "New activation" does as the offering page: not empty with refused closures, and shows them; the choice shows only with packs | Pointing to the offering page: one more step for the same answer |

## Project Structure

### Documentation (this mission)

```
kitty-specs/explorer-truth-fixes-01MAZ8E6/
├── spec.md, plan.md, research.md, tasks.md
├── quickstart.md
└── traces/              # approach, design decisions, tooling friction
```

No interface to Charter or the host changes, so there is no `contracts/` and no `data-model.md`.

### Source Code (repository root)

```
docs/architecture.md
web-ui/src/app/features/charter/
├── charter.routes.ts                               # #27
├── charter.routes.spec.ts                          # new
├── organisms/registration-form.ts                  # #24
├── organisms/registration-status.ts                # #27, link
├── pages/activations.page.ts                       # #27, link
├── pages/activation.page.ts, pages/pack.page.ts    # #28
├── pages/registration-shown-file.spec.ts           # new
├── pages/unfinished-list.spec.ts                   # new
├── pages/unreadable-activations.spec.ts            # new
├── pages/new-activation.page.ts                    # FR-008
├── pages/refused-closures-to-build-on.spec.ts      # new
├── state/activation.state.ts                       # FR-007
├── state/new-activation.state.ts                   # FR-008
├── state/registration.state.ts                     # #24
├── state/registration-refused-submit.spec.ts       # new
├── state/paged-list.ts                             # #28
└── state/paged-list-empty.spec.ts                  # new
```

**Structure Decision**: tests sit beside what they test, in new files whose names the open branches do not use.

## Implementation Concern Map

### IC-01 — What is sent is what is shown

- **Purpose**: close the gap through which an unseen archive is sent, and keep a refusal on screen.
- **Relevant requirements**: FR-001, FR-002
- **Affected surfaces**: `organisms/registration-form.ts`, `state/registration.state.ts`, `docs/architecture.md`
- **Sequencing/depends-on**: none
- **Risks**: an open branch rewrites parts of `submit()`; keep a line of distance from its edits.

### IC-02 — An address for every activation

- **Purpose**: let every id open.
- **Relevant requirements**: FR-003, FR-004
- **Affected surfaces**: `charter.routes.ts`, the two links, `docs/architecture.md`
- **Sequencing/depends-on**: none
- **Risks**: the open axe change lists routes by path and needs one follow-up edit after both are merged.

### IC-03 — Empty means nothing more

- **Purpose**: say a list is empty only when Charter has no more.
- **Relevant requirements**: FR-005, FR-006, FR-007, FR-008
- **Affected surfaces**: `state/paged-list.ts`, `state/activation.state.ts`, `pages/activations.page.ts`, `state/new-activation.state.ts`, `pages/new-activation.page.ts`, `pages/pack.page.ts`, `pages/activation.page.ts`, `docs/architecture.md`
- **Sequencing/depends-on**: none
- **Risks**: the cursor is cleared while a list is read again; emptiness must come from the answer, or the list flickers.
