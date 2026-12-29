# Implementation Plan: Only readable items are links

**Branch**: `claude/mission-readable-links` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/readable-links-01MAZQ6T/spec.md`

## Summary

Two places build a way to something Charter does not serve, because they do not look at the links in Charter's answer. Each gets one condition on the link that Charter gives for it. The fixtures get the links Charter sends, so the difference is tested.

## Technical Context

**Language/Version**: TypeScript 6.0 with Angular 22.1
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Vitest 4 through `ng test` with jsdom and `TestBed`; Chromium against the released Charter; the open axe change adds browser checks, run on the merged tree
**Target Platform**: browser UI
**Project Type**: web
**Performance Goals**: no further request to Charter
**Constraints**: small edits that merge with six open branches and one mission branch; tests in new files
**Scale/Scope**: 4 product files, 1 document, 2 new spec files

## Charter Check

- PC-001: Charter's answer decides what is a link; nothing is predicted from the kind.
- PC-002: names and refusals stay as Charter gives them.
- PC-006: organisms take types only from `data-access/`; the filter's rule stays in the page's state.
- PC-007: plain text is no control and takes no focus; axe on both pages, light and dark.
- PC-009, PC-010: red-first tests; `docs/architecture.md` in the same commit.
- PC-015: two conditions, no new component, no helper.

No violations.

## Design

| Part | Change | Not chosen |
|---|---|---|
| `effective-table.ts` | the name is the link of today inside `@if (a._links?.['effective-artifact'])`, else a `span` with the same type face and no underline | a link that is disabled: it still looks and is announced as one. A list of kinds: C-001. A note "no page": the list would explain what Charter does not |
| `pack.state.ts` | `artifactKinds` keeps the rows with `_links.artifacts` | also asking `artifact`: Charter gives the link only to such rows, so it would say nothing more |
| `charter.models.ts` | `KindEntry` declares `_links` | |
| `activation.state.ts` | nothing: its filter asks another list, which accepts kinds without the link | the same condition: would take away `anti_pattern`, which works there |
| Fixture port | items and kinds carry `_links` as Charter sends them; an anti-pattern as the last item of `effective`, without `_links`; the kinds `anti_pattern` (activatable, no list) with `_links: {}`; `lifecycle` as Charter answers it (`artifact: true`, `_links: {}`); the effective read of an item without the link is refused with `404 kind_not_found`, and that of one with it carries that read's own links (`self`, `artifact`, `up`) | leaving the default list as it is and an anti-pattern only in the new tests: the stand-in would keep hiding the fault, also from the browser checks of an open change |

The anti-pattern is the last item, because specs here and on open branches name rows by position. `summary` counts it.

Charter names the kind of a glossary `glossary_context` in the kinds and `glossary` in the lists. That fault has another cause and stays (research R4).

## Project Structure

### Documentation (this mission)

```
kitty-specs/readable-links-01MAZQ6T/
├── spec.md, plan.md, research.md, tasks.md
├── quickstart.md, red-proof.md, landing-review.md
└── traces/              # approach, design decisions, tooling friction
```

No interface to Charter changes, so there is no `contracts/` and no `data-model.md`.

### Source Code (repository root)

```
docs/architecture.md
web-ui/src/app/features/charter/
├── data-access/charter.models.ts
├── organisms/effective-table.ts
├── organisms/effective-table.spec.ts        # new
├── pages/pack-kinds.spec.ts                 # new
├── state/pack.state.ts
└── testing/fixture-charter-port.ts
```

**Structure Decision**: the tests are in new files whose names no open branch uses.

## Implementation Concern Map

### IC-01 — Follow the link when it is there

- **Purpose**: a name or a choice is offered only when Charter's answer links what it leads to.
- **Relevant requirements**: FR-001 to FR-005
- **Affected surfaces**: the files above
- **Sequencing/depends-on**: none
- **Risks**: a readable item that loses its link; a changed fixture that breaks a spec of an open branch; edits beside lines the open branches change.
