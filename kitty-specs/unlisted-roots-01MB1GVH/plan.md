# Implementation Plan: Every stored root has a box

**Branch**: `claude/mission-unlisted-roots` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/unlisted-roots-01MB1GVH/spec.md`

## Summary

The chooser makes its boxes from the offering and its choice from the stored roots. The repair gives both one source: the boxes are the packs on offer and, after them, every pack of the choice that is not on offer. A second, small repair makes "Read again" read the offering too, and keeps or explains what becomes of an unsaved choice.

## Technical Context

**Language/Version**: TypeScript 6.0 with Angular 22.1
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Vitest 4 through `ng test` with jsdom and `TestBed`; Chromium and axe against the released Charter
**Target Platform**: browser UI
**Project Type**: web
**Performance Goals**: one more request when the person asks to read again, none after a write
**Constraints**: small edits that merge with eleven open branches and two missions; tests in new files
**Scale/Scope**: 3 product files, 1 document, 2 new spec files, 1 spec file of the mission below

## Charter Check

- PC-001: the page says only that the offering does not list the pack; it does not foretell what Charter will say to the save. An empty choice can be sent, as today; Charter refuses it.
- PC-004: what is sent is what is ticked. The entity tag is named as before.
- PC-006: the chooser stays an organism: inputs in, choice out.
- PC-007: the mark is text inside the label, so it is part of the box's name; the message is a status.
- PC-009, PC-010: red-first tests; `docs/architecture.md` in the same commits.
- PC-015: no new component, no new state outside the chooser.

No violations.

## Design

| Part | Change | Not chosen |
|---|---|---|
| `pack-chooser.ts`, boxes (#46) | `boxes` = the offering in Charter's order, then the stored roots it does not list, in the document's order, each with its offering record or none. Without a record: the id and the badge "not in the offering", no version, no level | a list of its own for them: two places to look for one choice. Putting them first: a new offering would move every box. A disabled box: it could not be taken out. A reason: C-001 |
| `pack-chooser.ts`, order | stored ones first in stored order, then the others in the order of the boxes; unchanged for listed packs | |
| `activation.state.ts` (#47) | `readAgain()`: `reloadAll()` and the offering. The page calls it from the button and after a stale revision; `perform()` keeps `reloadAll()` | the offering in `reloadAll()`: every write would read it |
| `pack-chooser.ts`, an unsaved choice (#47) | a pack the person ticked keeps its box when it leaves the offering, marked like a stored one. When the stored roots change under an unsaved choice, the choice starts again from them, as today, and the chooser says so until the next tick. After a save the stored roots are the choice, so nothing is said | carrying the changes over to the new roots: merging is a decision the person should make, and pull request 23 pins the new start |

The mark uses `ToneBadge` of `ui/` in the tone caution.

Two product commits, each green by itself: #46, then #47.

## The seam with the mission on refused packs

That mission shows the refused closures above the chooser and hides the chooser when the offering has no packs. Both change the same lines, and its tests pin the hiding, so this branch is stacked on it. On top of it:

| Part | Change | Not chosen |
|---|---|---|
| `activation.page.ts` | the chooser stands beside the block of the offering's answer, no longer in it, and is there when the offering has packs or the document names roots | the condition inside `@if (offering.view().data; as offering)`: a failed read would destroy the chooser and with it the unsaved choice |
| `activation.state.ts`, `activation.page.ts` | the offering is no longer "empty" for the frame; the page shows the same message itself | the frame's empty state: it hides the stored roots too. Showing the chooser outside the frame: while the offering is not known, every stored root would be marked as not in it |
| `refused-root-packs.spec.ts` | where it expects no chooser because nothing is on offer, it expects the stored root as the only box; its list of boxes gains the unlisted root | leaving those tests out |

## Project Structure

### Documentation (this mission)

```
kitty-specs/unlisted-roots-01MB1GVH/
├── spec.md, plan.md, research.md, tasks.md
├── quickstart.md, red-proof.md, landing-review.md
└── traces/              # approach, design decisions, tooling friction
```

No interface to Charter changes, so there is no `contracts/` and no `data-model.md`.

### Source Code (repository root)

```
docs/architecture.md
web-ui/src/app/features/charter/
├── organisms/pack-chooser.ts
├── organisms/pack-chooser-unlisted.spec.ts  # new
├── pages/activation.page.ts
├── pages/activation-roots.spec.ts           # new
├── pages/refused-root-packs.spec.ts
└── state/activation.state.ts
```

**Structure Decision**: the tests are in new files whose names no open branch uses.

## Implementation Concern Map

### IC-01 — The boxes are the choice

- **Purpose**: what is ticked, counted and sent is one thing, whatever the offering lists.
- **Relevant requirements**: FR-001 to FR-008
- **Affected surfaces**: the files above
- **Sequencing/depends-on**: the mission on refused packs, for the condition around the chooser
- **Risks**: a stored root dropped by a save; a choice lost by a new read; an edit beside lines the open branches change.
