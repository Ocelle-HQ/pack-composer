# Implementation Plan: The top bar and the tabs fit a narrow screen

**Branch**: `claude/mission-narrow-top-bar` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)

## Summary

The row in the bar may wrap, in the order it has. The bar stays fixed to the top only from 46rem of width, where it is always one row of 3.5rem. The page keeps that room when it scrolls to something. The row of tabs may wrap as well. Only styles change.

## Technical Context

**Language/Version**: TypeScript, Angular 22, Tailwind CSS 4
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: `ng test` cannot measure a layout (jsdom has none). A Playwright check, kept as `research/browser-checks.patch` until pull request 22 brings the runner; red and green in a trial merge
**Target Platform**: Current browsers, served by the loopback host
**Project Type**: web
**Performance Goals**: no script added
**Constraints**: the lines of the status link and of the tab stay as they are (pull requests 22 and 39 change them)
**Scale/Scope**: three files

## Charter Check

- PC-007 (accessible): repairs 1.4.10 Reflow for the bar and the tabs, and 2.4.11 Focus Not Obscured.
- PC-009 (prove the test): shown red and green in the trial merge with 22. The check cannot run on `main` alone, so the suite has no failing test for these fixes until 22 is in. That needs the operator's exception; `landing-review.md` holds the state of that question.
- PC-014: no new dependency. PC-015: the smallest change that works. No violation.
- PC-010: no document describes how the bar behaves, so none changes.

## Project Structure

```
web-ui/src/app/layout/app-shell.ts                    # #43: classes only
web-ui/src/styles.css                                 # #49: room for the bar
web-ui/libs/ui/tabs/src/lib/hlm-tabs-list.ts          # #48: classes only
kitty-specs/<mission>/research/browser-checks.patch   # adds e2e/top-bar.spec.ts and e2e/tabs.spec.ts after 22
kitty-specs/<mission>/design/                         # pictures before and after
```

**Structure Decision**: The existing files.

## Design

### The bar (#43)

- **Wrap.** The row gets `flex-wrap`, padding in place of the fixed height, and a small gap between rows. The navigation gets `flex-auto` in place of `flex-1`: a basis of 0 would let it shrink to one column beside the name instead of moving to the next row. Its links may wrap as well.
- **Narrower links** below 46rem (8 px of padding in place of 12), so that the four links fit one row from 360 px. The navigation is moved out by the same 8 px, so that its text lines up with the name.
- **Fixed only where it is one row.** `sticky` applies from 46rem, together with a fixed height and no wrapping. So the bar has one height wherever it stays, whatever the status says. Below that it scrolls away.
- **Measured against the shell, not the window** (`@container` on the host, `@min-[46rem]:`). In a container query `rem` follows the size of the text on the page. In a media query it follows only the browser's setting. So the bar also adapts when a style or a tool enlarges the text.
- **Why 46rem.** One row with the longest status needs 723 px (45.2rem). A window of 768 px with a scrollbar leaves 753 px, some 47rem. 736 px lies between.

### The focus (#49)

- `scroll-padding-top: 4rem` on the page: the bar's 3.5rem and its line, and room for the focus ring. It grows with the text, as the bar does.
- It is set at every width. Where the bar scrolls away it only leaves a little more room above.

### The tabs (#48)

- `HlmTabsList` lets a horizontal row wrap and gives it a minimum height in place of the fixed one. A tab's height is a share of the row's, which a row without a fixed height does not give, so the row sets it, to the same value as before.
- The classes stand in the directive, not in `listVariants`, which the list with arrow buttons uses too; that one scrolls and must not wrap. Vertical tabs are not touched.

| Alternative | Why not |
|---|---|
| A menu that opens | More code, and the pages and the status are hidden behind a press |
| Name, status and theme in the first row, by `order` | The order on screen would differ from the keyboard's |
| A bar that scrolls sideways in itself | The status would still start off screen |
| A fixed bar of several rows, with `scroll-padding` | Takes up to half of a low window |
| `md:` in place of the container query | Does not see text enlarged by a style: the bar would be several rows high and fixed |
| A row of tabs that scrolls sideways | The last tabs would start out of sight |
| `scroll-margin` on what can have the focus | Many places in place of one |
| Breaking a status inside a word | Only for a status that Charter does not give; the name of the application could break as well |
| The browser check on `main` now | Needs the runner, the fixture build and the CI job of pull request 22: copying them would conflict with it |

## Implementation Concern Map

### IC-01 - The bar

- **Purpose**: The bar fits from 320 px and covers nothing.
- **Relevant requirements**: FR-001, FR-002, FR-003, FR-004, FR-005, FR-006
- **Affected surfaces**: `app-shell.ts`, `styles.css`, `research/browser-checks.patch`
- **Sequencing/depends-on**: none
- **Risks**: a change of the look on a wide screen; the container changes how something inside the shell is placed.

### IC-02 - The tabs

- **Purpose**: Every tab is on screen from 320 px.
- **Relevant requirements**: FR-005, FR-007
- **Affected surfaces**: `hlm-tabs-list.ts`, `research/browser-checks.patch`
- **Sequencing/depends-on**: IC-01 (the page is as wide as the bar until that fits)
- **Risks**: a change of the look where one row is enough; the other users of the component.
