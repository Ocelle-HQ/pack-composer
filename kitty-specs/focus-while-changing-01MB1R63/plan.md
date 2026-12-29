# Implementation Plan: Focus while an activation is changed

**Branch**: `claude/mission-focus-while-changing` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/focus-while-changing-01MB1R63/spec.md`

## Summary

A small directive for buttons: unavailable **with** the focus is `aria-disabled`, unavailable **without** it is `disabled` as today. In the table, Exclude and Reactivate become one button that turns round, and so do Select and Unselect. When a row or its buttons go, the table hands the focus to the row that is there now; when the whole list goes, the frame of the section does, as it already can.

## Technical Context

**Language/Version**: TypeScript 6.0 with Angular 22.1
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Vitest 4 through `ng test` with jsdom; Chromium through the runner of open-kitty/pack-composer#22, in a copy
**Target Platform**: browser UI
**Project Type**: web
**Performance Goals**: no further request
**Constraints**: the tests of 12 open branches pass unedited
**Scale/Scope**: 1 new product file, 5 changed, 1 document, 2 new spec files

## Charter Check

- PC-001, PC-002: nothing changes in what Charter is asked or how its answer is shown.
- PC-004: a second press and a held key send nothing; after a row is gone, no button of another artefact has the focus.
- PC-006: the directive knows no domain word and stands in `ui/`; the state knows no element.
- PC-007: this is what the mission is for.
- PC-009: red-first tests. What only a browser shows is checked in Chromium and kept as a patch: an exception, asked and not answered yet (C-003).
- PC-010, PC-015: the document in the same commit; one mechanism for all five places.

## Design

| Question | Decision | Not chosen |
|---|---|---|
| How does a button stay focused while unavailable? | `ui/hold-focus.ts`: `appHoldFocus` takes "unavailable", keeps whether the button has the focus, gives the template `disabled()` and sets `aria-disabled`. It emits `pressed` only when available | `aria-disabled` on every button: the other buttons of the page would stay in the tab order while they do nothing, and tests on two open branches ask for `disabled`. Giving the focus back after the answer: it is lost meanwhile |
| "Save packs" with nothing to save, "Delete" with nothing to delete | the same: unavailable for whatever reason. With the focus it stays, without it it is `disabled` | `disabled` for these reasons: the focus drops right after a done save |
| "Delete" while its confirmation is open | counts as focused, because the dialog gives the focus back. So does a button whose window is not in front | |
| Exclude and Reactivate, Select and Unselect | one button each, whose words and intention follow the stored document. The element stays, so the focus does | moving the focus from one to the other: a move for each change |
| The row is gone, others are left | the link of the row at the same place, or of the last row. A link and not the same button: a second press would exclude the next artefact, unseen (PC-004). `linkIn()` is there already | the section: the place in a long list would be lost |
| The buttons are gone, the row is not | the link of the same row | |
| No row is left, or the list failed | the frame of the section, or its button, as on `claude/mission-focus-after-retry` | a second helper |
| Never moved twice | the table acts in the `write` phase of the drawing and the frame in `read`, and each only while the focus is on the body | |
| A key held down | the repeated `keydown` of Enter is ignored, on these buttons and in the table, whose links can receive the focus meanwhile | |
| The fieldset of the packs and the field "Id" | stay `disabled` while Charter is asked, since a choice made then would be overwritten. The focus is on the button then | |

The base is `claude/mission-late-answers` merged with `claude/mission-focus-after-retry`. The first changes the same lines of the state; from the second the frame and the presets that stay are needed (R3). Copying them would put about 80 lines twice into open pull requests.

`docs/architecture.md`: a section on the focus while Charter is asked, and `ui/` names the directive.

Two product commits: buttons that hold the focus, then the table that hands it on.

## Known limits

- Software that presses a button without moving the focus to it, such as voice control, can leave the focus in a box of the packs or in "Id"; that is disabled while Charter is asked, and the focus is lost as today.
- When the activation cannot be read after "Save packs", the whole section of the packs goes, outside any frame, and the focus with it. `claude/unlisted-roots` puts that section into a frame, which then takes the focus.
- Pressing Enter twice, slowly enough that Charter has answered in between, excludes and reactivates. Each press does what the button says at that moment.

## Project Structure

### Documentation (this mission)

```
kitty-specs/focus-while-changing-01MB1R63/
├── spec.md, plan.md, research.md, tasks.md
├── research/browser-checks.patch
├── red-proof.md, landing-review.md
└── traces/              # approach, design decisions, tooling friction
```

No interface to Charter changes, so there is no `contracts/`, no `data-model.md` and no `quickstart.md`.

### Source Code (repository root)

```
docs/architecture.md
web-ui/src/app/
├── ui/hold-focus.ts, hold-focus.spec.ts               # new
├── ui/index.ts
└── features/charter/
    ├── organisms/effective-table.ts, preset-apply.ts, pack-chooser.ts
    ├── pages/activation.page.ts
    └── pages/focus-while-changing.spec.ts             # new
```

`pages/new-activation.page.ts` needs no change: its button is the pack chooser's.

**Structure Decision**: the tests are in new files whose names no open branch uses.

## Implementation Concern Map

### IC-01 — A button that stays

- **Purpose**: the focus is not lost while Charter is asked, nor when the button turns round.
- **Relevant requirements**: FR-001 to FR-004
- **Affected surfaces**: `ui/hold-focus.ts`, the organisms, the page
- **Sequencing/depends-on**: none
- **Risks**: a press that is let through; a button that stays unavailable.

### IC-02 — A row that is gone

- **Purpose**: the focus goes to what took its place, once.
- **Relevant requirements**: FR-005, FR-006
- **Affected surfaces**: `organisms/effective-table.ts`
- **Sequencing/depends-on**: IC-01
- **Risks**: a second move by the frame; a move away from where the person went.
