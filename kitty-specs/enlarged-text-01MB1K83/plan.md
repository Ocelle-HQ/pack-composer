# Implementation Plan: Enlarged text fits a narrow screen

**Branch**: `claude/mission-enlarged-text` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)

## Summary

Lists of facts have two columns only from 20rem of the shell's width, which is always the case at the normal text size. Rows that could not wrap may wrap. Long names may break. Only classes change.

## Technical Context

**Language/Version**: TypeScript, Angular 22, Tailwind CSS 4
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: `ng test` cannot measure a layout. A Playwright check, kept as `research/browser-checks.patch` until pull request 22 brings the runner; red and green in a trial merge
**Target Platform**: Current browsers, served by the loopback host
**Project Type**: web
**Performance Goals**: no script added
**Constraints**: no pixel changes at the normal text size
**Scale/Scope**: ten files, classes only

## Charter Check

- PC-007 (accessible): repairs 1.4.10 Reflow and 1.4.4 Resize Text on these pages.
- PC-009 (prove the test): red and green in the trial merge with 22; the pull request says that it cannot run on `main` alone.
- PC-014: no new dependency. PC-015: the smallest change that works. No violation.
- PC-010: no document describes these layouts, so none changes.

## Project Structure

```
web-ui/src/app/features/charter/pages/{connection,effective-artifact,pack,activation}.page.ts
web-ui/src/app/features/charter/organisms/{registration-status,pack-chooser,problem-view,governance-reports,registration-form}.ts
web-ui/src/app/ui/structured-value.ts
kitty-specs/<mission>/research/browser-checks.patch   # adds e2e/enlarged-text.spec.ts after 22 and the mission before
kitty-specs/<mission>/design/                         # pictures before and after
```

**Structure Decision**: The existing files.

## Design

- **Lists of facts** (`dl`, seven of them): `grid-cols-[max-content_1fr]` becomes `@min-[20rem]:grid-cols-[max-content_1fr]`. Below, a grid without columns puts each value under its name.
- **Long names**: `wrap-anywhere` on the list, or on the head of a pack and of an activation, where the heading needs it too.
- **Rows**: `flex-wrap` on a pack in the chooser, on the head of a skipped group and on the two register buttons.
- **A refusal**: `wrap-anywhere` for its first row only (`*:first:`). On the whole refusal it would change how the table of violations shares its width. The class stands on the frame, two lines above the heading that pull request 22 changes.
- **Document view**: `sm:` becomes `@min-[40rem]:`, the same 640 px at 100%.

| Alternative | Why not |
|---|---|
| One rule for every `dl` in `styles.css` | Would have to win over the classes of each list, out of sight of the markup |
| A shared component for lists of facts | More code; its rows differ; open work changes several of them |
| `fit-content(40%)` for the first column | At 320 px and 200% it leaves some 100 px for a revision or an address |
| A class on the head of the effective artefact page, to avoid a conflict | Avoids one of two conflicts, and the list would differ from the others |

## Implementation Concern Map

### IC-01 - Pages fit with enlarged text

- **Purpose**: No page is wider than the window with text at 200%.
- **Relevant requirements**: FR-001, FR-002, FR-003, FR-004, FR-005
- **Affected surfaces**: the ten files above, `research/browser-checks.patch`
- **Sequencing/depends-on**: none
- **Risks**: a change of the look at the normal text size; a state that only shows after an action (a registration) is not measured.
