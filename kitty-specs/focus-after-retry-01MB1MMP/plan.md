# Implementation Plan: Focus after asking again

**Branch**: `claude/mission-focus-after-retry` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/focus-after-retry-01MB1MMP/spec.md`

## Summary

Two repairs, a commit each. **The section**: the frame of the sections sees that its button is about to go with the focus on it, and puts the focus on the section, or on the button that asks again now. **The later page**: a list keeps the reason of a failed later page, marked as refreshing, while that page is read again; "Load more" stands inside the frame that shows the reason, so only one of the two buttons is there; and the page tells the frame that the first new row takes the button's place.

## Technical Context

**Language/Version**: TypeScript 6.0 with Angular 22.1
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Vitest 4 through `ng test` with jsdom and `TestBed`; Chromium by script for what jsdom cannot show (scrolling, Tab, axe)
**Target Platform**: browser UI
**Project Type**: web
**Performance Goals**: no more requests than before
**Constraints**: one repair of the focus, in the frame
**Scale/Scope**: 6 product files, 1 document, 3 new spec files

## Charter Check

- PC-003: a reason stays readable until there is something newer to say.
- PC-004: nothing is asked without a press.
- PC-006: the state knows no element, the organism calls no service; pages connect the two.
- PC-007: the focus is never lost, and is visible where it lands.
- PC-009, PC-010: red-first tests; `docs/architecture.md` in the same commit.
- PC-015: one repair for all sections, none per page.

No violations.

## Design

### Decision: where the focus goes

| What came | Where to | Why |
|---|---|---|
| the content of a section, or "nothing here" | the section (the frame's own element) | it stands where the button stood, every section has it, and Tab goes on into the content. Headings stand sometimes in the content, sometimes above it, sometimes nowhere |
| another failure with another button | that button | it does the same |
| new rows of a list | the link of the first new row | it stands exactly where the reason stood. Below the list, Tab would lead past all new rows, and the focus could be out of sight |
| a later page without rows | the frame below the list | "Load more" is in it when there is more |

`focus({ preventScroll: true })`: the person may have scrolled on. The section gets `tabindex="-1"` only when the focus is put there, so that a click on text elsewhere does not take the focus. Its outline is the browser's, which shows for the keyboard only.

### Decision: how the frame knows

An effect on `view` runs before Angular draws the answer, while the button is still there. Only if the button has the focus at that moment does it look again after the drawing, and moves the focus only if it is on the body then. So whoever moved the focus in between keeps it, and it cannot move twice: the Register page of open branches checks for the body as well. This is the way of `organisms/kind-filter.ts` on `claude/filter-choices`.

Not chosen: a repair in each page, as on the Register page, for some fifteen sections. A shared function for frame and Kind filter: the filter is on another open branch and sends the focus to its select; two short effects are simpler than one with options.

### Parts

| Point | Change |
|---|---|
| `paged-list.ts` | `loadMore()` after a failure marks the view of the later page as refreshing instead of replacing it; no second request and no "more" meanwhile. `lastPageStart()` gives the index of the first item of the latest later page |
| Pages of a pack and of an activation | the frame of the later page is always there, ready when there is nothing to say, and "Load more" is its content. A frame shows its content only when ready, so there is one button |
| Frame | the effect above; `landing`, a function that names another place for the focus; `readAgainLabel`, the words on the button of a refused section |
| Tables of artefacts | `link(row)` gives the link of a row |

The button of a refused later page says "Load more", not "Read it again": that page was never read. Tests of an open branch press that name.

`moreView()` is `null` after success and `hasMore()` is true after a failure, as before: tests of an open branch hold both.

## Project Structure

### Documentation (this mission)

```
kitty-specs/focus-after-retry-01MB1MMP/
├── spec.md, plan.md, research.md, tasks.md
├── quickstart.md, red-proof.md, landing-review.md
└── traces/              # approach, design decisions, tooling friction
```

No interface to Charter changes, so there is no `contracts/` and no `data-model.md`.

### Source Code (repository root)

```
docs/architecture.md
web-ui/src/app/features/charter/
├── organisms/
│   ├── charter-view-frame.ts
│   ├── charter-view-frame-focus.spec.ts    # new
│   ├── artifact-table.ts, effective-table.ts
├── pages/
│   ├── pack.page.ts, activation.page.ts
│   └── ask-again.spec.ts                   # new
└── state/
    ├── paged-list.ts
    └── paged-list-again.spec.ts            # new
```

**Structure Decision**: new spec files, because open branches add to the existing ones.

## Implementation Concern Map

### IC-01 — The section takes the focus of its button

- **Purpose**: asking again never loses the focus.
- **Relevant requirements**: FR-004, FR-005
- **Affected surfaces**: `organisms/charter-view-frame.ts`, `docs/architecture.md`
- **Sequencing/depends-on**: none
- **Risks**: every section stands in this frame; jsdom keeps focus where a browser drops it, so Chromium is asked as well.

### IC-02 — A later page is asked for again in place

- **Purpose**: the reason and one button stay, and the first new row takes the focus.
- **Relevant requirements**: FR-001 to FR-003
- **Affected surfaces**: `state/paged-list.ts`, both pages, both tables, the frame's `landing` and `readAgainLabel`, `docs/architecture.md`
- **Sequencing/depends-on**: IC-01
- **Risks**: `claude/explorer-fixes` changes the lines next to these in three files; the merge keeps both sides.
