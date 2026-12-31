# Implementation Plan: The review of the ten open changes

**Branch**: `claude/mission-round-2` | **Date**: 2026-12-31 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/review-of-round-2-01MB69KZ/spec.md`

## Summary

Each point of the review is settled in the change it belongs to, by a commit on that link, and the later links merge it. One rule decides what is read again after a list starts over, one helper keeps the focus, and a table keeps its roles. Tests that hold the same guarantee twice are joined, each join proved by breaks.

## Technical Context

**Language/Version**: TypeScript 6.0 with Angular 22.1
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Vitest 4 through `ng test` with jsdom and `TestBed`; Playwright with axe in Chromium
**Target Platform**: browser UI
**Project Type**: web
**Performance Goals**: no request more than before, one fewer when a pack's list is read again
**Constraints**: ten links, each green by itself; only merges and commits on top
**Scale/Scope**: about 12 product files, 1 document, about 10 test files

## Charter Check

- PC-001, PC-003: the page never shows parts that may differ without saying so.
- PC-004: nothing is read without a press; an unsaved choice names the revision it was made from.
- PC-006: the state knows no element, and the part below a list knows no pack.
- PC-007: focus, names, availability and table roles.
- PC-009, PC-010: red first; the document in the same commit.
- PC-015: one rule or helper in place of two to four.

No violations.

## Design

### What is read after a list starts over (93)

| | Today | From 93 on |
|---|---|---|
| "Read the list again" | the list, then everything around it | the list |
| Rest of the page older | read by itself; an unsaved choice of packs starts again when the stored packs changed | the note says so and offers "Read again" |
| When the note comes | when the list and the facts differ | also whenever a list started over, until the rest is read again |
| `pagedList` | `startedOver` after the rows are in, a flag `startingOver`, and two ways to read again: `retry()` and `reload()` | `startedOver` at the press, no flag, one way to read again: `reload()` |

Why this way round: the page reads nothing it was not asked for, and the person decides when their choice starts again. The price is one more press. It is paid on the page of a pack too, where nothing unsaved can be lost, because two rules for one button would be worse. The stale notice of 91 goes when the activation is read again, so now with that second press.

The comparison of list and facts is not enough here. It sees the counts and the stored document of an activation, or the facts of a pack. When one of these could not be read, or was read again by itself, it would say nothing, or take a true note away, while the presets or the reports are still old. So a list that started over is itself the reason for the note. That covers every case in which the rest was read by itself until now.

Not chosen: remember which revision the rest of the page is of, and compare each new list with it. It would spare the note when Charter gave up the list for another reason than a change, for more bookkeeping in both states. Not chosen either: read everything but the stored document. The document is what a write names, so the note would be needed all the same.

88 keeps its behaviour, because the note is not there before 93.

### Which revision a list is of (89, 93)

The check of later pages and the note share the read of the pack for a first page, and keep a rule each. A list goes on only when the revision of its first page is proved, by the fingerprint, or without any fingerprint by the read at once. A later page is taken when the pack read after it has that revision, as before: proof for it too would stop the list also when only another pack changed. The note also takes the same revision before and after the page for enough, because a false note costs more there than a missed one: it would come when another pack changes both before and after the page.

One helper for both was planned, built and taken back. It let a list go on when the revision was the same before and after its first page. That is no proof: the pack can have been replaced and put back around that page, and the list then mixes two revisions. The first review of the work showed it.

The pack is asked about at once, because later its fingerprint would have moved on. With no fingerprint and no known order nothing is asked and nothing is said.

### The focus (71, 93, 90)

One helper beside `focusPart`: it remembers what has the focus inside an element, and after the drawing calls back unless somebody chose another place. The phase of the drawing is an argument, because a row must act before the section around it. The callback is told whether the focus was lost: only the button below a list acts also when it was not. `focusPart` takes role, name and tabindex away again when the focus leaves.

`HoldFocus.hold()` takes the focus for a button whose row moved. It enables the button itself, because Angular would do so only at the next drawing, and puts back what was there when the browser did not give it the focus.

### Points by link

| Link | Product | Tests |
|---|---|---|
| 71 | focus helper; `focusPart` undoes itself; `aria-disabled` on the button below a list, also after a failure | later-page: the full set on one page, the wiring on the other |
| 86 | `size` for the list of a pack: port, adapter, fixture, state | `page-size.spec.ts` moves into the adapter's file; one stand-in for a paged list |
| 88 | none | follows 86 |
| 89 | the sentence about a pack is an input; `aria-disabled` on "Read the list again" | `fingerprint.spec.ts` moves; triples and pairs joined |
| 93 | the rule above; the note uses the focus helper | presentation of the note on one page |
| 90 | the table and the notice use the focus helper; `hold()` | the way back after a failure on each button with a condition of its own |
| 91 | none | "Read it again" once |
| 77 | explicit roles; a comment on the container | the accessibility tree at a narrow width |

### How a join is proved

For each join: a list of breaks of the product code, each run against the old tests and against the joined ones. Every break that the old ones caught, the joined ones must catch. The lists are in `test-joins.md`.

## Known limits

- When a pack is replaced before a later page is read, and put back before the question that follows, its list mixes two revisions and nothing says so. That is so since 89, whose text names it.
- After a filter, a pack that is replaced and put back around the one read of the list is not noticed by the note, as before: the facts and the pack agree again. The list stops at the next page.
- After a list started over, one more press brings the rest of the page up to date.
- The role of the table is stated twice, by the element and by an attribute, because the browser drops the first when the element is shown as a block.

## Project Structure

### Documentation (this mission)

```
kitty-specs/review-of-round-2-01MB69KZ/
├── spec.md, plan.md, research.md, tasks.md
├── red-proof.md, test-joins.md, landing-review.md
└── traces/              # approach, design decisions, tooling friction
```

No interface to Charter changes: `pageSize` is in its contract for this list already. So there is no `contracts/`, no `data-model.md` and no `quickstart.md`.

### Source Code (repository root)

```
README.md, web-ui/README.md
docs/architecture.md
web-ui/e2e/
web-ui/src/app/features/charter/{data-access,organisms,pages,state,testing}/
web-ui/src/app/ui/hold-focus.ts
```

**Structure Decision**: the code is changed where it is. The commits are made on the ten links; the mission's branch merges the last one.

## Implementation Concern Map

### IC-01 — The points of the review, each in its link

- **Purpose**: one rule for each thing, no guarantee lost.
- **Relevant requirements**: FR-001 to FR-011
- **Affected surfaces**: as above
- **Sequencing/depends-on**: in the order of the links
- **Risks**: a case in which the rest of the page was read again and no note comes now; a focus that two places want; a joined test that no longer fails.
