# Implementation Plan: One revision in the list of a pack

**Branch**: `claude/mission-one-pack-revision` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/one-pack-revision-01MB1TDX/spec.md`

## Summary

Before a later page is added to the list of a pack, the page makes sure that it comes from the same revision. The fingerprint that Charter sends with each page answers that at no cost when nothing changed. When it differs, the pack is read once and its revision decides. If the revision is another one, or cannot be tied to the page, the list ends in the state of a list that lost its place, which `claude/mission-load-more-after-change` brings.

## Technical Context

**Language/Version**: TypeScript 6.0 with Angular 22.1
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Vitest 4 through `ng test` with jsdom and `TestBed`; Chromium by script against a stand-in for Charter
**Target Platform**: browser UI
**Project Type**: web
**Performance Goals**: no further request when nothing changed
**Constraints**: a change of another pack is never reported
**Scale/Scope**: 6 or 7 product files, 1 document, 1 or 2 new spec files

## Charter Check

- PC-001: nothing is judged here but whether two answers are of one revision, by marks that Charter gives.
- PC-002, PC-003: when the question is refused or not answered, Charter's words stand below the list.
- PC-004: only reads, and none that repeats by itself.
- PC-006: the adapter reads the header, the state decides, the organism shows, the page connects them.
- PC-009, PC-010: red-first tests; `docs/architecture.md` in the same commit.
- PC-015: one hook in the list; no second state and no second button.

No violations.

## Design

### Decision: which mark

| Mark | Costs | Says |
|---|---|---|
| fingerprint of the page | nothing, it comes along | the same: nothing changed. Another: something did, perhaps another pack |
| `revision` of the pack | one request | whether this pack changed |

Both, in this order. A later page is judged like this:

1. It has the fingerprint of the pages before it: it is added.
2. Otherwise the pack is read. If that read has the fingerprint of the page, its revision is the page's.
   - The revision of the pages before: the page is added, and its fingerprint is the one to compare with from then on.
   - Another revision, or a read that cannot be tied to the page: the list has lost its place.
   - No answer, or a refusal: that is what "Load more" came to. The place is kept, and the button asks for it again.

A missing fingerprint never counts as the same (rule 1). Where both the page and the pack lack it, they count as tied (rule 2), so the revision alone decides. That is weaker by the moment between two requests, and better than to hold back each later page behind a proxy that drops a header.

Not chosen:

- *The fingerprint alone.* It would speak of a change whenever another pack changes.
- *The revision alone.* It costs a request for each press, and cannot tell which of two revisions the first page came from when the pack is replaced while the page opens: the facts and the list are read side by side.
- *The version.* It can stay the same while the content changes, by a write to one artefact.

### Decision: the revision of the first page

It is the one that the page shows above the list, when both answers have one fingerprint. That is the normal case. Otherwise the pack is read once more, right after the first page, while its fingerprint is most likely still the current one. When that does not tie them either, the revision is not known, and a later page with another fingerprint is not added.

The list never waits for this. It is asked for only when a later page needs it.

### Decision: what stands above the list

Until the press: the old facts above the old rows, both of one revision. With the press: the facts, the presets and the document are read again with the list, as "Read again" does on the page of an activation. Reading only the list would put new rows below an old revision, which is the bug in another place. This holds for each new start of a pack's list, also after a place that Charter refused.

### Decision: the words

The parent's sentence begins with "Charter does not go on from this place in the list". Here Charter did go on, so that part would be false. The page says: "This pack may have changed meanwhile, so no more rows were added." There is no refusal of Charter's to show beside it. The button, its label and what it does are the parent's.

"May", because one case is not certain: a page that could not be tied to a revision.

### Parts

| Point | Change |
|---|---|
| `data-access/result.ts` | `Ok` can hold the `fingerprint` of the read |
| `data-access/charter-http.adapter.ts` | takes it from `Charter-Source-Fingerprint` |
| `state/paged-list.ts` | an optional `follow(params, firstPage)`: it gives the check that each later page of that reading must pass. Used by "Load more" and by the parts of a list that is read again |
| `state/pack.state.ts` | the check above, and one way to read everything of the pack again |
| `organisms/later-page.ts`, `pages/pack.page.ts` | the sentence |
| `docs/architecture.md` | the rule, under "Reading again" |

### The base

Written before the code of `claude/mission-list-keeps-pages` and `claude/mission-load-more-after-change` is final. This branch takes both in before any product code is written, and this plan is brought up to date then.

`claude/explorer-fixes` changes `paged-list.ts` where rows are added and where a list counts as empty. The check stands before both.

## Project Structure

### Documentation (this mission)

```
kitty-specs/one-pack-revision-01MB1TDX/
├── spec.md, plan.md, research.md, tasks.md
├── quickstart.md, red-proof.md, landing-review.md
└── traces/              # approach, design decisions, tooling friction
```

No interface to Charter changes, so there is no `contracts/` and no `data-model.md`.

### Source Code (repository root)

```
docs/architecture.md
web-ui/src/app/features/charter/
├── data-access/    result.ts, charter-http.adapter.ts
├── organisms/      later-page.ts
├── pages/          pack.page.ts, pack-replaced.spec.ts (new)
└── state/          paged-list.ts, pack.state.ts
```

## Implementation Concern Map

### IC-01 — A later page is added only when it is of the same revision

- **Purpose**: the list of a pack never mixes two revisions, and says when it cannot go on.
- **Relevant requirements**: FR-001 to FR-005
- **Affected surfaces**: as above
- **Sequencing/depends-on**: the code of `claude/mission-load-more-after-change`
- **Risks**: the same lines change on that branch and on `claude/explorer-fixes`; stand-ins in tests of open branches send no fingerprint.
