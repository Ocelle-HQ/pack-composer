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
**Scale/Scope**: 1 new product file, 6 changed, 1 document, 2 new spec files

## Charter Check

- PC-001, PC-002: nothing changes in what Charter is asked or how its answer is shown.
- PC-004: a second press and a held key send nothing; after a row is gone, no button of another artefact has the focus.
- PC-006: the directive knows no domain word and stands in `ui/`; the state knows no element.
- PC-007: this is what the mission is for.
- PC-009: red-first tests. What only a browser shows is checked in Chromium and kept as a patch: an exception, granted on 2026-12-29 (C-003).
- PC-010, PC-015: the document in the same commit; one mechanism for all five places.

## Design

| Question | Decision | Not chosen |
|---|---|---|
| How does a button stay focused while unavailable? | `ui/hold-focus.ts`: `appHoldFocus` takes "unavailable", keeps whether the button has the focus, and sets `disabled` or `aria-disabled` itself. It emits `pressed` only when available | `aria-disabled` on every button: the other buttons of the page would stay in the tab order while they do nothing, and tests on two open branches ask for `disabled`. Giving the focus back after the answer: it is lost meanwhile |
| How is it said? | the live region of the page says "Asking Charter…" and how it ended, as today; `aria-disabled` is the state of the button. Whether a screen reader speaks a changed state or name by itself differs | |
| How does it look? | 60 percent opaque with the focus, 50 without as today: at 50 the focus ring falls below 3:1 | |
| From when can it be pressed again? | once the document that the change was made from is read again: `activation.state.ts` remembers which that was. A press in between would name a revision already used up | while anything is read: a base test allows a change during "Read again" |
| "Save packs" with nothing to save, "Delete" with nothing to delete | the same: unavailable for whatever reason. With the focus it stays, without it it is `disabled` | `disabled` for these reasons: the focus drops right after a done save |
| "Delete" while its confirmation is open | counts as focused, because the dialog gives the focus back. So does a button whose window is not in front | |
| Exclude and Reactivate, Select and Unselect | one button each, whose words and intention follow the stored document. The element stays, so the focus does | moving the focus from one to the other: a move for each change |
| The row is gone, others are left | the link of the row at the same place, or of the last row. A link and not the same button: a second press would exclude the next artefact, unseen (PC-004). `linkIn()` is there already. The page scrolls to it: the buttons stand at the far right, so on a narrow screen the link is out of sight | the section: the place in a long list would be lost |
| The buttons are gone, the row is not | the link of the same row | |
| No row is left, or the list failed | the frame of the section, or its button, as on `claude/mission-focus-after-retry` | a second helper |
| Never moved twice | the table acts in the `write` phase of the drawing and the frame in `read`, and each only while the focus is on the body | |
| "Dismiss" and "Read it again" in the notice | the page puts the focus on the chosen tab, the first control below the notice, which names the section. Without scrolling, and only if the focus went with the notice | `focusPart()` on what is below: that would give the tabs a second role and name, where a real control stands |
| A key held down | on these buttons the repeated `keydown` of Enter is ignored, and the space bar while the button is unavailable and each repeat of it; in the table, whose links can receive the focus meanwhile, the repeated Enter is ignored too | |
| A mouse button, finger or pen that goes down while the button is unavailable | its press is ignored, whenever it ends: by then the button may do the opposite. The next press counts | |
| The fieldset of the packs and the field "Id" | stay `disabled` while Charter is asked, since a choice made then would be overwritten. The focus is on the button then | |

The base is `claude/mission-late-answers` merged with `claude/mission-focus-after-retry`. The first changes the same lines of the state; from the second the frame and the presets that stay are needed (R3). Copying them would put about 80 lines twice into open pull requests.

`docs/architecture.md`: a section on the focus while Charter is asked, and `ui/` names the directive.

Three product commits: buttons that hold the focus, the table that hands it on (#65), and the notice (#66).

### For whoever merges second

- `claude/unlisted-roots` and `claude/mission-enlarged-text` change lines next to the button of `pack-chooser.ts`. Keep `[appHoldFocus]` and `(pressed)` there; with `[disabled]` and `(click)` the focus is lost again.
- `claude/readable-links` shows some names without a link. `linkIn()` then gives the link of the pack in the same row. That is accepted: it keeps the place, it is the right row, and pressing it changes nothing; a test has such a row. To name the artefact, `linkIn()` would have to look for its name, also for "Load more".
- `claude/unlisted-roots` splits `reloadAll()`. `readAfterWrite()` then has to call its `reloadActivation()`.

## Known limits

- Software that presses a button without moving the focus to it, such as voice control, can leave the focus in a box of the packs or in "Id"; that is disabled while Charter is asked, and the focus is lost as today.
- When the activation cannot be read after "Save packs", the whole section of the packs goes, outside any frame, and the focus with it, as before. `claude/unlisted-roots` puts that section into a frame, which then takes the focus.
- Pressing Enter again once the page has read the activation again undoes the change: the button says so by then.
- While the page reads the activation again after a change, the buttons stay unavailable. When that read hangs, "Read again" does not free them, where before this mission they stayed usable. The host ends such a read after 60 seconds. Freeing them would only let through a change that names an old revision.
- A mouse button held down on a button from before a change that is then made with Enter on the same button, and released after the answer, presses it.
- In a low and narrow window (320 by 600), "Asking Charter…" moves the page down by a line, and a button at the lower edge can be almost out of sight.
- Focus on a button of an older notice is lost when the next answer replaces that notice by one of another kind. For that the person has to press again and then go back to the older notice, all before Charter answers.
- A change made in a row that came with "Load more": the list starts again with its first page, as before (open-kitty/pack-composer#72), and the focus goes to its last row.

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
    ├── state/activation.state.ts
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

### IC-03 — The notice is closed

- **Purpose**: the focus goes on to the chosen tab.
- **Relevant requirements**: FR-006, FR-007
- **Affected surfaces**: `pages/activation.page.ts`
- **Sequencing/depends-on**: none
- **Risks**: a move although the focus was elsewhere.
