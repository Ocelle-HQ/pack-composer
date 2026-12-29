# Implementation Plan: Focus after asking again

**Branch**: `claude/mission-focus-after-retry` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/focus-after-retry-01MB1MMP/spec.md`

## Summary

Two repairs, a commit each. **Sections (#62)**: the frame of the sections sees that its button is about to go with the focus on it, and puts the focus on the section, or on the button that asks again now. **Later pages (#62, #63)**: what stands below a paged list becomes one organism for both pages. It has one button, which stays while the page is read, also after a failure with the reason, and it sends the focus to the first new row.

## Technical Context

**Language/Version**: TypeScript 6.0 with Angular 22.1
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Vitest 4 through `ng test` with jsdom and `TestBed`; Chromium by script for what jsdom cannot show (scrolling, Tab, axe)
**Target Platform**: browser UI
**Project Type**: web
**Performance Goals**: no more requests than before
**Constraints**: no page repairs the focus
**Scale/Scope**: 7 product files changed, 2 new, 1 document, 4 new spec files

## Charter Check

- PC-003: a reason stays readable until there is something newer to say.
- PC-004: nothing is asked without a press.
- PC-006: the state knows no element, the organism calls no service; pages connect the two.
- PC-007: the focus is never lost, and is visible where it lands.
- PC-009, PC-010: red-first tests; `docs/architecture.md` in the same commit.
- PC-015: one repair for all sections and one for both lists, none per page.

No violations.

## Design

### Decision: where the focus goes

| What came | Where to | Why |
|---|---|---|
| the content of a section, or "nothing here" | the section (the frame's own element), named "Charter's answer" | it stands where the button stood, every section has it, and Tab goes on into the content. Headings stand sometimes in the content, sometimes above it, sometimes nowhere |
| another failure with another button | that button | it does the same |
| new rows of a list | the first link in the first new row | it stands exactly where the reason stood. Below the list, Tab would lead past all new rows, and the focus could be out of sight |
| a later page without rows | "Load more", or else the place after the list, named "After the list" | it stands where the button stood |
| another state for a whole section, with the focus in its content | the button that asks again, or else the section | the content is gone |

`focus({ preventScroll: true })`: the person may have scrolled on. A section gets `tabindex="-1"`, a role and a name only once the focus is put there. After that a click on its text focuses it, which does no harm and shows no outline. The outline is the browser's, which shows for the keyboard only.

### Decision: how the frame knows

Angular calls `ngOnChanges` as soon as the frame has its new view, before anything of the answer is drawn. An effect would run too late: by then the page has removed what stands in its own `@if` inside the section. The frame acts only if the focus is then on something that goes: the button, or anything in the section when the section is not ready any more. While it stays ready, the content looks after its own focus. After the drawing it moves the focus only if that is on the body. So whoever moved the focus in between keeps it. The Register page of open branches checks for the body as well, so there it moves once. The page of relations on `claude/5-graph-view` does not check: there it goes on to the page's heading, as that branch wants. Whichever branch lands second adds that check. This is the way of `organisms/kind-filter.ts` on `claude/filter-choices`.

Not chosen: a repair in each page, as on the Register page, for some fifteen sections. A shared function for frame and Kind filter: the filter is on another open branch and sends the focus to its select.

### Decision: what stands below a list

`app-later-page` shows either "Load more", with "Loading" beside it while the page is read, or the frame with the reason and its button. It outlives both buttons, so it can move the focus when either goes, and when "Load more" stays but rows have come. It also watches whether there is more, because reading the list anew takes "Load more" away and brings it back.

Not chosen: "Load more" inside the frame, the first prototype. A frame hides its content while it loads, so the first press would still lose the button. A repair in both pages would stand there twice.

### Parts

| Point | Change |
|---|---|
| `paged-list.ts` | `loadMore()` after a failure marks the view of the later page as refreshing instead of replacing it; no second request meanwhile. `lastPageStart()` gives the index of the first item of the latest later page, and `null` once the list is read anew |
| `later-page.ts` | new, as above |
| `focus-part.ts` | new: puts the focus on a part of the page, with a name |
| Frame | `ngOnChanges`; `readAgainLabel`, the words on the button of a refused section |
| Tables of artefacts | `linkIn(row)` gives the first link in a row. By row, not by link: on `claude/readable-links` an artefact can be without one |
| Pages of a pack and of an activation | use `app-later-page` and tell it which row is new |

The button of a refused later page says "Load more", not "Read it again": that page was never read. Tests of an open branch press that name.

`moreView()` is `null` after success, and `hasMore()` is true after a failure and false while a page is read, as before: tests of an open branch hold all three.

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
│   ├── later-page.ts                       # new
│   ├── focus-part.ts                       # new
│   ├── artifact-table.ts, effective-table.ts, index.ts
├── pages/
│   ├── pack.page.ts, activation.page.ts
│   ├── connection-focus.spec.ts            # new
│   └── later-page.spec.ts                  # new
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

### IC-02 — A later page is asked for in place

- **Purpose**: one button and the reason stay, and the first new row takes the focus.
- **Relevant requirements**: FR-001 to FR-003, FR-005, FR-006
- **Affected surfaces**: `state/paged-list.ts`, `organisms/later-page.ts`, both pages, both tables, the frame's `readAgainLabel`, `docs/architecture.md`
- **Sequencing/depends-on**: IC-01
- **Risks**: open branches change lines next to these: `claude/explorer-fixes` in both pages and `paged-list.ts`, `claude/5-graph-view` in the imports of a page. Both sides are kept.
