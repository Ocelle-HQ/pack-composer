# Implementation Plan: Refused packs on the Packs tab

**Branch**: `claude/mission-refused-roots` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/refused-roots-01MB1GQ8/spec.md`

## Summary

The section "The packs it builds on" gets the same three lines of behaviour the open change gives "New activation": the refused closures of the offering above the chooser, the chooser only when there are packs, and the message that there are none when Charter answers neither. One rule in the state, one block in the template, one sentence in the documentation, one new spec file.

## Technical Context

**Language/Version**: TypeScript 6.0 with Angular 22.1
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Vitest 4 through `ng test` with jsdom and `TestBed`; axe and a look in Chromium in the landing check
**Target Platform**: browser UI
**Project Type**: web
**Performance Goals**: no further request to Charter
**Constraints**: small edits that merge with the 11 open branches; tests in a new file
**Scale/Scope**: 2 product files, 1 document, 1 new spec file

## Charter Check

- PC-001, PC-002: the closures are shown as Charter gives them, by the organism the Offering page uses. The page does not link a refused closure with a root pack: that would be a judgement.
- PC-003: "refused" is no longer shown as empty, and empty says so.
- PC-004: a save keeps every root pack the person did not take out. That such a pack has no box is older, and reported.
- PC-006: the rule for empty is state and stays in `state/`.
- PC-007: axe on the tab in each case.
- PC-009, PC-010: red-first tests; `docs/architecture.md` in the same commit.
- PC-015: no new part, input or word.

No violations.

## Design

| Point | Change | Not chosen |
|---|---|---|
| Rule for empty | `offering` in `ActivationState`: empty when there is neither a pack nor a refused closure, as in the open change and in `OfferingState` | A shared constant for the three states: touches files an open branch changes. Better once that is in |
| Section | In the frame: `app-refused-closures` when there are any, then `app-pack-chooser` when there are packs | A message inside the chooser: it does not know the refusals, and three pages would have to agree on it |
| Words | `emptyMessage` and `refusedContext` as on "New activation" | New words: two places for one act would differ |
| Root packs without a box | Nothing changes; a test on the page holds what the chooser does today: it keeps them | Boxes for them: a change of the chooser, which "New activation" shares and an open branch tests. Reported as a bug |

With only refused closures there is no chooser, so nothing can be saved from here. That takes nothing away: before, the button was there but could not be pressed, because without a box nothing can differ from the stored packs.

## Project Structure

### Documentation (this mission)

```
kitty-specs/refused-roots-01MB1GQ8/
├── spec.md, plan.md, research.md, tasks.md
├── quickstart.md, red-proof.md, landing-review.md
└── traces/              # approach, design decisions, tooling friction
```

No interface to Charter changes, so there is no `contracts/` and no `data-model.md`.

### Source Code (repository root)

```
docs/architecture.md
web-ui/src/app/features/charter/
├── pages/activation.page.ts                # the Packs tab only
├── pages/refused-root-packs.spec.ts        # new
└── state/activation.state.ts               # the rule for empty
```

**Structure Decision**: the tests sit beside the page, in a new file whose name the open branches do not use.

## Implementation Concern Map

### IC-01 — The section says what Charter said

- **Purpose**: show refusals, choices or "none" for what they are.
- **Relevant requirements**: FR-001 to FR-005
- **Affected surfaces**: `state/activation.state.ts`, `pages/activation.page.ts`, `docs/architecture.md`
- **Sequencing/depends-on**: none
- **Risks**: the Offering part and its heading now stand on a second page; its heading has a fixed id, which must stay the only one on the page.
