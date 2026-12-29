# Implementation Plan: One revision after a filter

**Branch**: `claude/mission-filter-same-revision` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/filter-same-revision-01MB1VAP/spec.md`

## Summary

Each time a list is begun, the page compares the marks of its first page with those of the facts. When they differ, or it cannot find out, a note above the tabs says so and one button reads everything again. An activation has the marks in its answers. A pack needs its revision, which the check of `claude/mission-one-pack-revision` finds out already for lists with a next page.

## Technical Context

**Language/Version**: TypeScript 6.0 with Angular 22.1
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Vitest 4 through `ng test` with jsdom and `TestBed`; Chromium by script against a stand-in for Charter
**Target Platform**: browser UI
**Project Type**: web
**Performance Goals**: no further request when nothing changed
**Constraints**: a change elsewhere is never reported; a filter changes nothing but the list
**Scale/Scope**: 7 product files (2 new), 1 document, 1 new spec file

## Charter Check

- PC-001, PC-002: two marks that Charter gives are compared; nothing is judged beyond that.
- PC-003: when the page cannot find out, it says "may" and offers to read again.
- PC-004: only reads, none by itself. The revision that a write names stays the one the person was shown.
- PC-006: the state compares, the organism shows, the page connects them.
- PC-009, PC-010: red-first tests; `docs/architecture.md` in the same commit.
- PC-015: one small helper and one small organism for both pages.

No violations.

## Design

### Decision: say it and offer it, not read again by itself

| | Say it, one button | Read the facts again by itself |
|---|---|---|
| An activation with a choice of packs that is not saved | stays, and "Save packs" still names the old revision, so Charter refuses it | is lost when the stored packs changed; otherwise it would be saved over a document that the person has not seen |
| The person learns of the change | yes | no: the revision above the list becomes another one |
| Charter changes again while it reads | the note is there for it | the note is needed as well, or it reads without end |
| Cost | one press | none |

The first row decides for the activation: writing over what was not seen is the costliest failure in the project charter. A pack has nothing to write, so there reading by itself would do no harm. It gets the same note all the same: it needs it for the third row anyway, and two pages that look alike then behave alike.

### Decision: what is compared

- **Activation**: `revision` and `governanceFingerprint` of the first page of the list with those of `summary`, the read that stands above the list and is the same operation without filters. Everything else around is read together with it. No request.
- **Pack**: the revision found for the first page with that of the facts on screen. How it is found is the way of `claude/mission-one-pack-revision`: the latest read of the pack, when it has the source fingerprint of the page; otherwise the pack is read once, after the page came. That answer is kept, so the next filter costs nothing when nothing moved since.
  - If the two fingerprints differ even then, that check calls the revision of the page unknown. For this note the answer is good enough: what was read after the page has the revision of the facts, or the facts are old.
  - No answer, or a refusal: unknown, so the note is shown.

`follow` is asked today only for a list with a next page. It is asked for the first page of every list from now on.

### Decision: when it is said

Facts and list are read apart, so for a moment they differ without a reason to say so. A helper in `state/` gives a signal:

1. No facts on screen: no.
2. The facts, the list or the revision of its first page are being read: as before.
3. Otherwise: whether the marks differ.

So the note does not flash after a write or a list that starts over, and with its button it stays in place while the press is answered. A mark belongs to a pack id, so nothing of it reaches the next pack. The answer of a check that a newer list overtook is dropped.

### Decision: the button

"Read again" reads the facts and the list. Reading the facts alone would not do: if Charter changed once more, they would be newer than the list, and pressing again could never help. An activation has `reloadAll()` for it. A pack gets one: the pack, presets, document, list. The list keeps its length and filter, as with every reading again.

The choice of packs that is not saved then stays when the stored packs are the same, as with "Read again" at the top today. If the stored packs changed, it starts anew from them; the person asked for it.

### Decision: place, words and focus

The note stands between the facts and the tabs, because it concerns the presets, the document and the other tabs too. It looks like the note about a stale write (caution colours) and is said politely by `app-announced-note`:

- Pack: "The pack may have changed while this page was open. The list and the rest of the page may show different revisions."
- Activation: "The activation or one of its packs may have changed while this page was open. The list and the rest of the page may show different revisions."

The focus stays on the filter: nothing around it is drawn anew. After a press it stays on the button while Charter is asked. When the answer takes the button away, the focus goes to the facts by `focusPart()`: on a pack the frame around them, which is there in each state, on an activation the header. If the note stays, so does the focus. Focus that is elsewhere is left alone.

### Parts

| Point | Change |
|---|---|
| `state/may-differ.ts` (new) | the helper above |
| `state/paged-list.ts` | `follow` is called for the first page of every reading, not only when more follows |
| `state/pack.state.ts` | keeps what `follow` finds, with the pack id; `mayDiffer`; `reloadAll()` |
| `state/activation.state.ts` | keeps the marks of the first page; `mayDiffer` |
| `organisms/changed-note.ts` (new), `organisms/index.ts` | the note, its button and the focus |
| `pages/pack.page.ts`, `pages/activation.page.ts` | show it |
| `docs/architecture.md` | the rule, under "Reading again" |

How `follow` hands the first page to an activation, which has no check for later pages, is settled on the final code of the base: the smallest change to its signature.

### The base

`claude/mission-one-pack-revision` is not settled. Product code starts when it is. If `follow` ends up in another shape, this plan is brought up to date first.

## Project Structure

### Documentation (this mission)

```
kitty-specs/filter-same-revision-01MB1VAP/
├── spec.md, plan.md, research.md, tasks.md
├── quickstart.md, red-proof.md, landing-review.md
└── traces/              # approach, design decisions, tooling friction
```

No interface to Charter changes, so there is no `contracts/` and no `data-model.md`.

### Source Code (repository root)

```
docs/architecture.md
web-ui/src/app/features/charter/
├── organisms/      changed-note.ts (new), index.ts
├── pages/          pack.page.ts, activation.page.ts, filter-after-change.spec.ts (new)
└── state/          may-differ.ts (new), paged-list.ts, pack.state.ts, activation.state.ts
```

## Implementation Concern Map

### IC-01 — A page says when its list and its facts may be of different revisions

- **Purpose**: nobody takes the rows of one revision for those of another.
- **Relevant requirements**: FR-001 to FR-006
- **Affected surfaces**: as above
- **Sequencing/depends-on**: the code of `claude/mission-one-pack-revision`
- **Risks**: open branches change the same two pages; stand-ins in their tests may answer list and facts with marks that do not match, or without a source fingerprint.
