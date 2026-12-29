# Implementation Plan: Enlarged text fits a narrow screen

**Branch**: `claude/mission-enlarged-text` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)

## Summary

Lists of facts share one named style, `fact-list`. It has two columns only from 20rem of the shell's width, which is always the case at the normal text size. Rows that could not wrap may wrap. Long names may break. Below 56rem of the shell each violation of a refusal is a block. Only classes, that one style and the styles of the violations change.

## Technical Context

**Language/Version**: TypeScript, Angular 22, Tailwind CSS 4
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: `ng test` cannot measure a layout. A Playwright check, kept as `research/browser-checks.patch` until pull request 22 brings the runner; red and green in a trial merge
**Target Platform**: Current browsers, served by the loopback host
**Project Type**: web
**Performance Goals**: no script added
**Constraints**: no pixel changes at the normal text size where values fitted, but for the table of violations below 896 px
**Scale/Scope**: sixteen files: classes, one style rule, the styles of the table of violations

## Charter Check

- PC-007 (accessible): repairs 1.4.10 Reflow and 1.4.4 Resize Text on these pages.
- PC-009 (prove the test): red and green in the trial merge with 22. It cannot run on `main` alone, which needs the operator's exception.
- PC-014: no new dependency. **Open:** the new look of the violations below 896 px at the normal text size is a visible change that the operator has to decide. The operator has been asked and has not answered yet. PC-015: the smallest change that works. No violation.
- PC-010: no document describes these layouts, so none changes.

## Project Structure

```
web-ui/src/styles.css                                 # fact-list
web-ui/src/app/features/charter/pages/{connection,effective-artifact,artifact,pack,activation}.page.ts
web-ui/src/app/features/charter/organisms/{registration-status,registration-form,pack-chooser,problem-view,governance-reports,write-outcome,preset-list,reference-list}.ts
web-ui/src/app/ui/{breadcrumb,structured-value}.ts
kitty-specs/<mission>/research/browser-checks.patch   # adds e2e/enlarged-text.spec.ts after 22 and the mission before
kitty-specs/<mission>/design/                         # pictures before and after
```

**Structure Decision**: The existing files.

## Design

- **Lists of facts** (`dl`, seven of them): `@utility fact-list` in `styles.css`. Two columns from 20rem of the shell; below, each value under its name, with a little more room before the next name. Long values break.
- **Long names**: `wrap-anywhere`, which is inherited, on the heads of the pages, the path at the top, the list of packs, presets, references, a registration, a refusal and the result of a change. In the document view as well, but Markdown there gets `break-word`, which leaves tables as they are.
- **Rows**: `flex-wrap` on a pack in the chooser and its last row, on the head of a skipped group, on the two register buttons, on the buttons in the head of an activation, and on the first row of a change that is done, below 20rem. For that one the class stands on the frame (`@max-[20rem]:*:first:flex-wrap`), because pull request 22 changes the line below the row. In the chooser the name leaves room for the box, so that the two stay together.
- **A refusal**: `wrap-anywhere` on the whole. Its table keeps `break-word` and its look from 56rem of the shell; below, each violation is a block with the name of the column above each value. These names are for the eye (`content: 'Code' / ''`); a screen reader takes them from the header row, which stays in the page out of sight. These rules stand in `styles` of the component, because they are about four kinds of elements at once.
- **Document view**: `sm:` becomes `@min-[40rem]:`, the same 640 px at 100%.

| Alternative | Why not |
|---|---|
| The same three classes on each of the seven lists | Repeated, and a new list would forget one |
| A shared component for lists of facts | More code; its rows differ; open work changes several of them |
| `fit-content(40%)` for the first column | At 320 px and 200% it leaves some 100 px for a revision or an address |
| `wrap-anywhere` on the whole page | Every table would squeeze its columns in place of scrolling |
| A frame that scrolls for the table of violations | Tried: axe reports `scrollable-region-focusable`, and at 320 px and 200% it shows a table of 1551 px through 124 px |

## Implementation Concern Map

### IC-01 - Pages fit with enlarged text

- **Purpose**: No page is wider than the window with text at 200%.
- **Relevant requirements**: FR-001, FR-002, FR-003, FR-004, FR-005
- **Affected surfaces**: the files above, `research/browser-checks.patch`
- **Sequencing/depends-on**: none
- **Risks**: a change of the look at the normal text size; a label of a button that breaks inside a word; a state that nobody thought of.
