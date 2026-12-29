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
**Scale/Scope**: 5 product files, 1 document, 2 new spec files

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
2. Otherwise the pack is read, after the page came.
   - It has the revision of the pages before: the page is added, and its fingerprint is the one to compare with from then on. The revision was the same before the page and after it, which shows the page to be of it unless the pack was replaced and put back in between (accepted, see the spec). So the two answers need not have one fingerprint; if they had to, a change of another pack between them would be reported.
   - It has another revision, or that of the pages before is not known: the list has lost its place.
   - No answer, or a refusal: that is what "Load more" came to. The place is kept, and the button asks for it again. Between two parts of a list that is read again it is the same: what came is shown, and the button goes on from there.

A missing fingerprint never counts as the same.

After each answer that was waited for, the list looks whether it was begun anew meanwhile, and then drops the page.

Not chosen:

- *The fingerprint alone.* It would speak of a change whenever another pack changes.
- *The revision alone.* It costs a request for each press, and cannot tell which of two revisions the first page came from when the pack is replaced while the page opens: the facts and the list are read side by side.
- *The version.* It can stay the same while the content changes, by a write to one artefact.

### Decision: the revision of the first page

It is that of the latest read of the same pack, when that has the fingerprint of the first page. That is the normal case: the facts and the list are read side by side, and a read under way is waited for. The same fingerprint is proof, however old the answer. The fingerprint covers all packs, so the pack must be the same too.

Otherwise the pack is read once more, at once and not only when a later page needs it: later its fingerprint would have moved on. If the two have one fingerprint now, or if one of them has none, this is the revision. If not, or if that read fails, the revision is not known until the list is read again.

The rows are shown without waiting for this.

### Decision: what stands above the list

Until the press: the old facts above the old rows, both of one revision unless the pack was replaced between the facts and the first page. The rows are not mixed then either, but the facts above them stay the old ones without a word; that belongs to #82. After the press: once the new rows are in, the facts, the presets and the document are read again, by the option `startedOver` that the parent gave the list for the page of an activation. Reading only the list would put new rows below an old revision, which is the bug in another place. "Once they are in" for the parent's reason: a Charter that cannot be reached would otherwise take the facts off the page. This holds for each press of that button, also after a place that Charter refused.

### Decision: the state and the words

The view of the later page gets the status `ready` when a page came that does not belong to the list. `startsOver` is true then, as after a refused place, so the button, its label, what it asks for, the focus and the note while it reads are the parent's. `app-later-page` shows the button inside the frame it already has, because there is no refusal that would bring one.

The parent's sentence begins with "Charter does not continue this list from here." Here Charter did continue it, so that would be false. In this state the page says only: "The pack may have changed meanwhile, so no more rows were added." It is said to screen readers like the parent's.

"May", because it is not certain when the revision of the first page is not known.

### Parts

| Point | Change |
|---|---|
| `data-access/result.ts` | `Ok` can hold the `fingerprint` of the read |
| `data-access/charter-http.adapter.ts` | takes it from `Charter-Source-Fingerprint` |
| `state/paged-list.ts` | an option `follow(params, first)`, called with the first page of each reading that has more to come. It gives the check that each later page of that reading must pass: yes, no, or the failure to find out. One helper reads a later page and asks the check, for `loadMore()` and for the parts of `read()`. "No" gives the view the status `ready`, and `startsOver` counts it |
| `state/pack.state.ts` | the check above; it keeps the latest answer of the pack itself with its id, since a view does not hold the fingerprint. `startedOver` reads facts, presets and document again |
| `organisms/later-page.ts` | the sentence and the button for that status |
| `docs/architecture.md` | the rule, under "Reading again", and what "starts over" now covers |

The list of an activation gives no `follow`, so nothing changes there.

A list that fits in one page never asks for its revision: `follow` is not called for it.

### The base

This branch holds the code of `claude/mission-list-keeps-pages` and `claude/mission-load-more-after-change`. `claude/explorer-fixes` changes `paged-list.ts` where rows are added and where a list counts as empty. The check stands before both.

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
├── data-access/    result.ts, charter-http.adapter.ts, fingerprint.spec.ts (new)
├── organisms/      later-page.ts
├── pages/          pack-replaced.spec.ts (new)
└── state/          paged-list.ts, pack.state.ts
```

## Implementation Concern Map

### IC-01 — A later page is added only when it is of the same revision

- **Purpose**: the list of a pack never mixes two revisions, and says when it cannot go on.
- **Relevant requirements**: FR-001 to FR-005
- **Affected surfaces**: as above
- **Sequencing/depends-on**: the code of `claude/mission-load-more-after-change`
- **Risks**: the same lines change on that branch and on `claude/explorer-fixes`; stand-ins in tests of open branches send no fingerprint.
