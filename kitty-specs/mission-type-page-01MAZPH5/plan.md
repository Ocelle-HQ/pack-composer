# Implementation Plan: The page of a mission type

**Branch**: `claude/mission-mission-type-page` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/mission-type-page-01MAZPH5/spec.md`

## Summary

One repair in one page, with the types and the fixture port brought in line with what Charter answers. The page takes the activation and the artefact's id from its own address, and shows a row of the standing only when the answer has it.

## Technical Context

**Language/Version**: TypeScript 6.0 with Angular 22.1
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Vitest 4 through `ng test` with jsdom and `TestBed`; Chromium against the released Charter; the open axe change adds browser checks, run on the merged tree
**Target Platform**: browser UI
**Project Type**: web
**Performance Goals**: no further request to Charter
**Constraints**: small edits that merge with the six open branches; tests in a new file
**Scale/Scope**: 3 product files, 1 document, 1 new spec file

## Charter Check

- PC-001, PC-002: the page stops saying what Charter did not say, and keeps its words for what it did.
- PC-003: a refused or unavailable read is shown as before.
- PC-006: types stay in `data-access/`, the page only reads them.
- PC-007: axe on the changed page, light and dark.
- PC-009, PC-010: red-first tests; `docs/architecture.md` in the same commit.
- PC-015: no new component, no second request.

No violations.

## Design

| Part | Change | Not chosen |
|---|---|---|
| Page | link `['/packs', e.packId, e.kind, artifactId()]`; heading and context line from `artifactId()` and `activationId()`; each row inside an `@if` on its own member, `required` by "is it there" and not by "is it true" | Follow `_links.artifact`: it is an API address, and turning it into a page address means parsing it. A special case for the kind `mission_type`: would miss the asset and the next kind |
| Types | `EffectiveArtifactDetail` stands by itself: `kind` and `packId` always, every part of the standing optional, no `artifactId`, no `activationId` and no index signature, so a page that takes either id from the answer or prints a missing state does not compile | A union of two shapes told apart by `kind`: Charter's kinds are an open word list here. Making `EffectiveArtifact` (the list's item) optional too: the list always answers it |
| Fixture port | the effective read and the body of the mission type `software-dev` answer Charter's envelope; the list of the effective set stays as it is | Adding it to the list: other tests, also on open branches, count its rows |

The compiler then catches both ids taken from the answer and a badge without a word. It does not see the rest: a template may print an optional value, and `e.required ? 'yes' : 'no'` is valid for an optional boolean (`required` is optional on `main` already). Tests hold those.

## Project Structure

### Documentation (this mission)

```
kitty-specs/mission-type-page-01MAZPH5/
├── spec.md, plan.md, research.md, tasks.md
├── quickstart.md, red-proof.md, landing-review.md
└── traces/              # approach, design decisions, tooling friction
```

No interface to Charter changes, so there is no `contracts/` and no `data-model.md`.

### Source Code (repository root)

```
docs/architecture.md
web-ui/src/app/features/charter/
├── data-access/charter.models.ts
├── pages/effective-artifact.page.ts
├── pages/effective-artifact.page.spec.ts             # new
└── testing/fixture-charter-port.ts
```

**Structure Decision**: the tests sit beside the page, in a new file whose name the open branches do not use.

## Implementation Concern Map

### IC-01 — Only what Charter answered

- **Purpose**: the page of an artefact under an activation shows Charter's answer and nothing else.
- **Relevant requirements**: FR-001 to FR-005
- **Affected surfaces**: the four product and document files above
- **Sequencing/depends-on**: none
- **Risks**: a row hidden although Charter answered it (`required` false); edits beside lines the open branches change.
