# Implementation Plan: The notice about an unknown outcome can be closed

**Branch**: `claude/mission-close-unknown-notice` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/close-unknown-notice-01MB1W3J/spec.md`

## Summary

The case `unavailable` of the notice gets the button that the case `refused` has, in the same place. The page already closes the notice and moves the focus.

## Technical Context

**Language/Version**: TypeScript 6.0 with Angular 22.1
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Vitest 4 through `ng test` with jsdom and `TestBed`; Chromium by script for the keyboard, the widths and axe
**Target Platform**: browser UI
**Project Type**: web
**Performance Goals**: no further request
**Constraints**: open branches change the same file; the change stays inside the one case
**Scale/Scope**: 1 product file, 1 document, 2 spec files

## Charter Check

- PC-003: what is not known is still said, until the person closes it.
- PC-004: nothing is read or sent without a press.
- PC-007: the focus is not lost; axe.
- PC-009, PC-010: red-first tests; `docs/architecture.md` in the same commit.
- PC-015: the smallest change.

No violations.

## Design

| Point | Decision | Not chosen |
|---|---|---|
| Place | Below the message, on the left, as for a refused change | At the right of the message, as for a done change: that has a short title beside it, this one is a long sentence, which gets no room at 320 pixels |
| Inside or outside the alert | Outside, as for a refused change: the alert, which interrupts, holds the message only. The polite live region of the page is around both, so a screen reader may still name the button, as it may there | Inside: "Dismiss" would belong to the message |
| A button to read again in the notice, as for a stale change | No: not asked for, and "Read again" stands at the top | |
| Closing | The output `dismiss`, which the page binds already | |

## Tests

| Test | File |
|---|---|
| "Dismiss" closes the notice about an unknown outcome and hands the focus to the chosen tab | `pages/focus-while-changing.spec.ts`, one more row |
| The steps of the report: not answered, "Read again", the notice stays, "Dismiss" | the same file |
| Closed while Charter is still away: the notice goes, the section still says that Charter is unavailable | the same file |
| The same for the deletion of an activation that cannot be read; closing sends nothing | `pages/delete-unreadable.spec.ts` |

That no notice goes by itself is held by `pages/stale-notice.spec.ts` already.

## Known limits

- New activation and Register show outcomes that cannot be closed, whatever the outcome ([research.md](research.md)). That may be intended; the operator decides.

## Project Structure

```
docs/architecture.md
web-ui/src/app/features/charter/
├── organisms/write-outcome.ts
└── pages/
    ├── delete-unreadable.spec.ts
    └── focus-while-changing.spec.ts
kitty-specs/close-unknown-notice-01MB1W3J/
├── spec.md, plan.md, research.md, tasks.md
├── red-proof.md, landing-review.md
└── design/              # pictures before and after, and the script that made them
```

**Structure Decision**: no new file; the tests stand beside those of the other notices.

## Implementation Concern Map

### IC-01 — The button

- **Purpose**: every notice can be closed.
- **Relevant requirements**: FR-001 to FR-003
- **Affected surfaces**: as above
- **Sequencing/depends-on**: none
- **Risks**: the notice closes by itself; the focus is lost; a conflict with an open branch.
