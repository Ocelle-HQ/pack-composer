# Implementation Plan: A change during a re-read is read again

**Branch**: `claude/mission-reread-after-change` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/reread-after-change-01MB1HV2/spec.md`

## Summary

`charterResource` counts the requests to read and makes the count part of what Angular's resource reads for. A new request then always replaces the one before, and Angular drops the older answer by itself. The next read waits for the one under way, so Charter is asked one at a time. The view keeps the previous answer.

## Technical Context

**Language/Version**: TypeScript 6.0 with Angular 22.1
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Vitest 4 through `ng test` with jsdom and `TestBed`
**Target Platform**: browser UI
**Project Type**: web
**Performance Goals**: no more requests than before when nothing was under way
**Constraints**: `charter-view.ts` alone; none of its users changes
**Scale/Scope**: 1 product file, 1 document, 1 extended and 1 new spec file

## Charter Check

- PC-001, PC-003: the page never shows a dropped answer, and says that it is reading while it waits.
- PC-004: nothing is written or sent again by itself. Reads only.
- PC-006: the repair stays in `state/`.
- PC-009, PC-010: red-first tests; `docs/architecture.md` in the same commit.
- PC-015: one mechanism, in the one place all users share.

No violations.

## Design

### Decision: one more read after the one under way

| Way | For | Against |
|---|---|---|
| Start anew at once, ignore the older answer | the newest answer comes as early as it can | every press sends its requests on top of those under way: ten presses on an activation are some fifty more. They wait for the same few connections of the browser and for a Charter that is slow already |
| The same, and stop the older request | as above, without the pile | a signal through every read of the port, the adapter and the fixture, which open branches change; Charter may go on working at a stopped request |
| **One more read after the one under way** | at most one under way and one waiting, however often the button is pressed; one file | the newest answer comes later by what is left of the older read, at most until the host gives up on it |

Chosen: the third. The delay is shown ("Reading Charter again…"), the load is bounded, and no user or port changes.

### Parts

| Point | Change |
|---|---|
| Request | `{ params, asked }`, a new object for each call of `reload()`. A request in the gap before Angular takes an answer in counts as well |
| Loader | waits for the read under way if it is for the same params; sends nothing if it was overtaken meanwhile or the page was left |
| View | the previous answer, marked as refreshing, while the same params are read; the same object until the newest answer is in, so that nothing that depends on it reads again |
| `reload()` | takes in the present answer first. Signals are lazy: without it, an answer nobody had looked at yet could not be kept |

The older answer is not shown even marked as refreshing: the frame shows that mark only on content, not on "empty", a refusal or "unavailable".

## Project Structure

### Documentation (this mission)

```
kitty-specs/reread-after-change-01MB1HV2/
├── spec.md, plan.md, research.md, tasks.md
├── quickstart.md, red-proof.md, landing-review.md
└── traces/              # approach, design decisions, tooling friction
```

No interface to Charter changes, so there is no `contracts/` and no `data-model.md`.

### Source Code (repository root)

```
docs/architecture.md
web-ui/src/app/features/charter/
├── pages/change-while-reading.spec.ts      # new
└── state/
    ├── charter-view.ts
    └── charter-view.spec.ts                # extended
```

**Structure Decision**: the tests of the mechanism sit with its other tests; what the person sees is tested on the pages, in a new file.

## Implementation Concern Map

### IC-01 — A request to read is never dropped

- **Purpose**: the page ends on an answer read after the latest request.
- **Relevant requirements**: FR-001 to FR-005
- **Affected surfaces**: `state/charter-view.ts`, `docs/architecture.md`
- **Sequencing/depends-on**: none
- **Risks**: every Charter-backed section rests on this function; the whole suite is run here and on the merge with the open branches.
