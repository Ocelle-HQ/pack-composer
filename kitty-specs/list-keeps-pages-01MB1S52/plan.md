# Implementation Plan: A long list keeps its rows

**Branch**: `claude/mission-list-keeps-pages` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/list-keeps-pages-01MB1S52/spec.md`

## Summary

The shared list remembers how many rows it has shown of the present choice. Reading it again asks for that many from the first page on, in as few requests as Charter allows, and puts them on the screen once all are in.

## Technical Context

**Language/Version**: TypeScript 6.0 with Angular 22.1
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Vitest 4 through `ng test` with jsdom and `TestBed`; Chromium by script against the host and a stand-in for Charter
**Target Platform**: browser UI
**Project Type**: web
**Performance Goals**: 1 request for each 200 rows
**Constraints**: the repair is in the shared list, not in a page
**Scale/Scope**: 6 product files changed, 1 document, 3 new spec files

## Charter Check

- PC-003: what could not be read is said, below what could be.
- PC-004: nothing is asked for that the person had not asked for before.
- PC-006: the state asks the port; no page and no organism changes.
- PC-009, PC-010: red-first tests; `docs/architecture.md` in the same commit.
- PC-015: one repair for both lists.

No violations.

## Design

### Decision: a larger page, not page by page

A re-read asks for all rows shown with one `pageSize`, at most 200, and for the rest after it.

- Charter's contract allows 1 to 200, so 100 rows take one request instead of two, and 700 take four instead of fourteen.
- One answer is one state of Charter. The fewer answers a list is made of, the less can change between them.
- The person waits for one answer instead of a row of them.

A list of which only the first page was shown is read as before, without a size: how large a first page is stays Charter's choice.

Not chosen: all pages at the same time. Each needs the cursor of the one before.

### Decision: no limit for very long lists

A re-read never takes more requests than the person needed to load the rows, and as a rule a quarter of them. A list of 700 rows takes four. A fixed limit would bring the bug back for those who have the longest way to go again.

This also ends the re-read when Charter gives fewer rows than asked for, or pages without rows: after as many requests as before, what is there is shown, with "Load more" below it.

### Decision: how many rows

The most rows this choice has shown so far, not those of the last answer. So a re-read that fails, or fails in part, does not make the list forget how far the person had come. Another choice starts at nothing.

### Decision: what is shown meanwhile

The old rows stay, marked as being read again. New rows are collected beside them and take their place together. When a later part fails, those collected take their place, with the reason and the button below, as for any later page. The button asks for the page that failed.

When the first part fails, the section shows why, as before.

### Decision: "Load more" meanwhile

- **Pressed before**: its answer belongs to the old list. It is dropped, as today, and "Load more" is there again after the re-read. The page is not added by itself: "as many rows as before" is what the person was promised, and the focus would otherwise go to a row that nobody asked for after the change.
- **During the re-read**: there is no "Load more", as today. Its cursor would be refused after a change.

### Decision: a list that has become shorter

Charter's last page ends the re-read, whatever number was asked for. All that is left is shown. When it is nothing, the section says so.

### Parts

| Point | Change |
|---|---|
| `paged-list.ts` | reads until as many rows are in as were shown; `load` gets the size |
| `activation.state.ts`, `pack.state.ts` | hand the size to the port |
| `charter-port.ts`, `charter-http.adapter.ts` | `pageSize` for both lists, sent only when given |
| `charter.models.ts` | the largest page Charter answers |

## Project Structure

### Documentation (this mission)

```
kitty-specs/list-keeps-pages-01MB1S52/
├── spec.md, plan.md, research.md, tasks.md
├── quickstart.md, red-proof.md, landing-review.md
└── traces/              # approach, design decisions, tooling friction
```

The interface to Charter is used further, not changed, so there is no `contracts/` and no `data-model.md`.

### Source Code (repository root)

```
docs/architecture.md
web-ui/src/app/features/charter/
├── data-access/
│   ├── charter-port.ts, charter-http.adapter.ts, charter.models.ts
│   └── page-size.spec.ts                   # new
├── pages/
│   ├── changed-row-stays.spec.ts           # new
│   └── later-page.spec.ts                  # one test corrected
└── state/
    ├── paged-list.ts, activation.state.ts, pack.state.ts
    └── paged-list-keeps-rows.spec.ts       # new
```

**Structure Decision**: new spec files, because open branches add to the existing ones.

## Implementation Concern Map

### IC-01 — The list keeps its rows

- **Purpose**: a change or a re-read does not take the person back to the first page.
- **Relevant requirements**: FR-001 to FR-004
- **Affected surfaces**: `state/paged-list.ts`, both states that use it, the port and its adapter, `docs/architecture.md`
- **Sequencing/depends-on**: none
- **Risks**: `claude/explorer-fixes` changes lines next to these; both sides are kept. One test of the base demands the bug (`pages/later-page.spec.ts`, "keeps the focus below the list when that is read anew meanwhile": the row of the later page must be gone). It keeps what it says of the focus and gets the new rows.
