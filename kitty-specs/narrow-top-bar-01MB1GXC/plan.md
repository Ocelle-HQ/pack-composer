# Implementation Plan: The top bar fits a narrow screen

**Branch**: `claude/mission-narrow-top-bar` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)

## Summary

The row in the bar may wrap, in the order it has. The bar stays fixed to the top only from 48rem of width, where it is one row. Only classes in `app-shell.ts` change.

## Technical Context

**Language/Version**: TypeScript, Angular 22, Tailwind CSS 4
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: `ng test` cannot measure a layout (jsdom has none). A Playwright check, kept as `research/top-bar-check.patch` until pull request 22 brings the runner; red and green in a trial merge
**Target Platform**: Current browsers, served by the loopback host
**Project Type**: web
**Performance Goals**: no script added
**Constraints**: the line of the status link stays as it is (pull requests 22 and 39 change it)
**Scale/Scope**: one file

## Charter Check

- PC-007 (accessible): repairs 1.4.10 Reflow for the bar and does not worsen 2.4.11.
- PC-009 (prove the test): shown red and green in the trial merge with 22. The check cannot run on `main` alone; the pull request says so.
- PC-014: no new dependency. PC-015: the smallest change that works. No violation.
- PC-010: no document describes how the bar behaves, so none changes.

## Project Structure

```
web-ui/src/app/layout/app-shell.ts                    # classes only
kitty-specs/<mission>/research/top-bar-check.patch    # adds web-ui/e2e/top-bar.spec.ts after 22
```

**Structure Decision**: The existing shell component.

## Design

- **Wrap.** The row gets `flex-wrap`, a minimum height in place of the fixed one, and a small gap between rows. The navigation gets `flex-auto` in place of `flex-1`: a basis of 0 would let it shrink to one column beside the name instead of moving to the next row. Its links may wrap as well.
- **Narrower links** below 48rem (8 px of padding in place of 12), so that the four links fit one row from 360 px. The navigation is moved out by the same 8 px, so that its text lines up with the name.
- **Fixed only where it is one row.** `sticky` applies from 48rem. Below that the bar scrolls away, so it needs no `scroll-padding`, whose value would have to follow the number of rows.
- **Measured against the shell, not the window** (`@container` on the host, `@3xl:`). In a container query `rem` follows the size of the text on the page. In a media query it follows only the browser's setting. So the bar also adapts when a style or a tool enlarges the text.
- Longest status and 48rem: at 768 px all statuses fit one row (57 px high with its line), as before.

| Alternative | Why not |
|---|---|
| A menu that opens | More code, and the pages and the status are hidden behind a press |
| Name, status and theme in the first row, by `order` | The order on screen would differ from the keyboard's |
| A bar that scrolls sideways in itself | The status would still start off screen |
| A fixed bar of several rows, with `scroll-padding` | Takes up to half of a low window |
| `md:` in place of the container query | Does not see text enlarged without a zoom: the bar would be several rows high and fixed |
| The browser check on `main` now | Needs the runner, the fixture build and the CI job of pull request 22: copying them would conflict with it |

## Implementation Concern Map

### IC-01 - The bar

- **Purpose**: The bar fits from 320 px and covers nothing.
- **Relevant requirements**: FR-001, FR-002, FR-003, FR-004, FR-005
- **Affected surfaces**: `app-shell.ts`, `research/top-bar-check.patch`
- **Sequencing/depends-on**: none
- **Risks**: a change of the look on a wide screen; the container changes how something inside the shell is placed.
