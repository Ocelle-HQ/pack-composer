# Implementation Plan: The question before a deletion fits a small window

**Branch**: `claude/mission-dialog-fits` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)

## Summary

The dialog gets a greatest height, the height of the window, and scrolls inside it. Long words break. Where it has to scroll when it opens, the dialog itself is the first stop of the keyboard, so the focus starts at its top. All of it is in our own `confirm-dialog.ts`.

## Technical Context

**Language/Version**: TypeScript, Angular 22, Tailwind CSS 4
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Playwright and axe (`web-ui/e2e`, brought by the parent branch); jsdom has no layout
**Target Platform**: Current browsers, served by the loopback host
**Project Type**: web
**Performance Goals**: one measurement when the dialog opens
**Constraints**: no pixel changes where the dialog fits
**Scale/Scope**: one product file, one new file of browser checks

## Charter Check

- PC-007 (accessible): repairs 1.4.4 Resize Text and 1.4.10 Reflow; keeps 2.4.3 Focus Order, 2.4.7 Focus Visible and 2.4.11 Focus Not Obscured.
- PC-009 (prove the test): ordinary browser checks, red on the unfixed code. No exception is needed.
- PC-010: no document describes the dialog, so none changes.
- PC-014: no new dependency. PC-015: one file. No violation.

## Project Structure

```
web-ui/src/app/ui/confirm-dialog.ts   # the repair
web-ui/e2e/confirm-dialog.spec.ts     # the checks, new
kitty-specs/<mission>/design/         # pictures before and after
```

**Structure Decision**: The existing component.

## Design

**Where.** In our component, not in `libs/ui/alert-dialog`. That folder is a copy of spartan-ng's code; its generator writes the files anew, and a repair there would be lost without a word. The copied content element takes classes from its user and lets them win, and `ConfirmDialog` is its only user, so nothing more is needed. A second user of the copied dialog would have to bring the same classes, or better, use `ConfirmDialog`.

**What.**

- `max-h-dvh overflow-y-auto` on the content: the whole dialog scrolls, text and buttons together.
- `wrap-anywhere` on the content, which is inherited, as on the pages (mission enlarged-text). The labels of the buttons do not break, because buttons keep their text on one line.
- The start of the focus. The dialog library puts it on the first stop. On a narrow window that is Cancel, the last thing on the screen, and the browser scrolls to it: the question is out of sight. So when the dialog opens and has to scroll, it becomes a stop itself (`tabindex="0"`), and the library's own rule puts the focus there. The ARIA Authoring Practices advise the same: start at the top where the first control would scroll the start of the text away.
- A mark for the focus on the dialog, drawn inside its edge, because outside the edge there may be no window.

| Alternative | Why not |
|---|---|
| Repair the copied `hlm-alert-dialog-content.ts` | An update of the copied code loses it |
| Only the text scrolls, the buttons stay | Two stacked buttons take 176 px at 200%; in a low window nothing is left for the text |
| The focus stays on Cancel | The dialog opens scrolled to its end, without the question |
| The focus always starts on the title | Changes the dialog where it fits: Enter no longer means Cancel |
| Scroll back to the top after the focus is on Cancel | The button with the focus is hidden |

## Implementation Concern Map

### IC-01 - The dialog fits

- **Purpose**: The question can be read and answered at any window and text size.
- **Relevant requirements**: FR-001, FR-002, FR-003, FR-004, FR-005
- **Affected surfaces**: the two files above
- **Sequencing/depends-on**: none
- **Risks**: the measurement must come before the library sets the focus; a scroll bar where the dialog fits.
