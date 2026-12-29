# Implementation Plan: The question before a deletion fits a small window

**Branch**: `claude/mission-dialog-fits` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)

## Summary

The dialog gets a greatest height, the height of the window, and scrolls inside it. Long words break. Where it has to scroll when it opens, the focus starts on its title. A button that has the focus stays on screen when the window changes. All of it is in our own `confirm-dialog.ts`.

## Technical Context

**Language/Version**: TypeScript, Angular 22, Tailwind CSS 4
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Playwright and axe (`web-ui/e2e`, brought by the parent branch); jsdom has no layout
**Target Platform**: Current browsers, served by the loopback host
**Project Type**: web
**Performance Goals**: one measurement when the dialog opens, and one observer while it is open
**Constraints**: no visible change where the dialog fits
**Scale/Scope**: one product file, one new file of browser checks, one line of documentation

## Charter Check

- PC-007 (accessible): repairs 1.4.4 Resize Text and 1.4.10 Reflow; keeps 2.4.3 Focus Order, 2.4.7 Focus Visible and 2.4.11 Focus Not Obscured.
- PC-009 (prove the test): ordinary browser checks, red on the unfixed code. No exception is needed.
- PC-010: `docs/architecture.md` said that the delete dialog is not checked with axe. It now says where it is.
- PC-014: no new dependency. PC-015: one file. No violation.

## Project Structure

```
web-ui/src/app/ui/confirm-dialog.ts   # the repair
web-ui/e2e/confirm-dialog.spec.ts     # the checks, new
docs/architecture.md                  # says that they exist
kitty-specs/<mission>/design/         # pictures before and after
```

**Structure Decision**: The existing component.

## Design

**Where.** In our component, not in `libs/ui/alert-dialog`. That folder is a copy of spartan-ng's code; its generator writes the files anew, and a repair there would be lost without a word. The copied content element takes classes from its user and lets them win, and `ConfirmDialog` is its only user, so nothing more is needed. (Pull request 22 does change a copied file, for the tabs. There the colour itself was wrong, for every user of the tabs.) A second user of the copied dialog would have to bring the same classes, or better, use `ConfirmDialog`.

**What.**

- `max-h-dvh overflow-y-auto` on the content: the whole dialog scrolls, text and buttons together.
- `wrap-anywhere` on the content, which is inherited, as the open branch of the mission enlarged-text does it on the pages. The labels of the buttons do not break, because buttons keep their text on one line.
- The start of the focus. The dialog library puts it on the first stop. On a narrow window that is Cancel, the last thing on the screen, and the browser scrolls to it: the question is out of sight. So when the dialog opens and has to scroll, its title gets `tabindex="-1"` and `cdkFocusInitial`, the mark by which the library finds where to start. The title is no stop for Tab, so the round of the focus stays as it was. The ARIA Authoring Practices advise the same. The title is measured and marked in one step in `afterRenderEffect`, straight on the element: a separate read phase, or a signal bound in the template, comes after the library has set the focus.
- While the dialog is open a `ResizeObserver` brings a button that visibly has the focus back on screen when the window or the text changes. Not the title, and not for a person with a mouse, whose focus is on Cancel without their doing: they keep their place. The parts of the dialog are observed too, because the buttons take longer to grow than the dialog. `scroll-py-2` leaves room for the ring around the button.
- The mark for the focus on the title is the browser's outline in the colour of the theme.

| Alternative | Why not |
|---|---|
| Repair the copied `hlm-alert-dialog-content.ts` | An update of the copied code loses it |
| Only the text scrolls, the buttons stay | The two stacked buttons and the space around them take 209 px at 200%; in a low window nothing is left for the text |
| The focus stays on Cancel | The dialog opens scrolled to its end, without the question |
| The focus starts on the title also where the dialog fits | Changes what works: Enter no longer means Cancel |
| The scrolling part is a stop itself (`tabindex="0"`) | It holds the buttons, and the library then takes it for the last stop too: Shift+Tab never reaches a button. A reviewer found it |
| Scroll back to the top after the focus is on Cancel | The button with the focus is hidden |

## Implementation Concern Map

### IC-01 - The dialog fits

- **Purpose**: The question can be read and answered at any window and text size.
- **Relevant requirements**: FR-001, FR-002, FR-003, FR-004, FR-005
- **Affected surfaces**: the three files above
- **Sequencing/depends-on**: none
- **Risks**: the measurement must come before the library sets the focus; a scroll bar where the dialog fits.
