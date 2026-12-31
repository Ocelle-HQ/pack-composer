# Implementation Plan: One revision after a filter

**Branch**: `claude/mission-filter-same-revision` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/filter-same-revision-01MB1VAP/spec.md`

## Summary

Each time a list is begun, the page compares the marks of its first page with those of the facts. When they differ, or it cannot find out, a note above the list says so and one button reads everything again. An activation has the marks in its answers. A pack needs its revision, which the way of `claude/mission-one-pack-revision` finds out.

## Technical Context

**Language/Version**: TypeScript 6.0 with Angular 22.1
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Vitest 4 through `ng test` with jsdom and `TestBed`; Chromium by script against a stand-in for Charter
**Target Platform**: browser UI
**Project Type**: web
**Performance Goals**: no further request when nothing changed
**Constraints**: while Charter answers, a change elsewhere is not reported after a filter; a filter changes nothing but the list
**Scale/Scope**: 8 product files (2 new), 1 document, 1 new spec file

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

- **Activation**: `revision` and `governanceFingerprint` of the first page of the list with those of `summary`, the same operation without filters, whose marks stand above the list; and `revision` with that of `activation`, because a write names its entity tag. The two are separate reads and can differ. No request.
- Tensions and skipped carry the marks as well, and presets and document of a pack an entity tag. They are not compared: they are read together with the facts, and what happens between those reads is not a matter of the list.
- **Pack**: the first page of each reading with the facts on screen, in this order:
  1. Both have the same source fingerprint: they match, whatever was found before.
  2. A fingerprint is missing, and the facts were not there before the list was asked for: nothing is known, and nothing is said.
  3. Otherwise the pack is read once, after the page came, unless the latest answer of the pack has the fingerprint of the page already. That answer is kept, so the next filter costs nothing when nothing moved since.
     - It has another revision than the facts, or there is no answer, or a refusal: they may not match.
     - It has the revision of the facts: they match if the facts were there before the list was asked for (the revision was the same before and after the page), or if the answer has the fingerprint of the page. If neither, the facts can be newer than the list, and they may not match.

  Without facts on screen there is nothing to compare and nothing is asked. Facts that come later are compared by the same rules.

The list says which page it begins with: a signal with the first page's result, set in one step with the rows and empty while there are none. So an answer that was overtaken never counts. The state compares from there. `follow` stays as the base has it; where it and the note ask about the same page, they share one request.

### Decision: when it is said

Facts and list are read apart, so for a moment they differ without a reason to say so. A helper in `state/` gives a signal:

1. Another pack or activation than before: no.
2. Facts or list are not there, are being read, or the pack is being asked about the first page, or a write is under way: as before. What was found belongs to one first page; a page without a finding is still being asked about.
3. Otherwise: whether the marks differ. One pair that differs is enough, also when another fact of an activation could not be read.

So the note does not flash after a write or a list that starts over, does not speak of the person's own write, does not come because something could not be read, and keeps its button until all is in.

### Decision: the button

"Read again" reads the facts and the list. Reading the facts alone would not do: if Charter changed once more, they would be newer than the list, and pressing again could never help. An activation has `reloadAll()` for it. A pack gets one: the pack, presets, document, list. The list keeps its length and filter, as with every reading again.

The choice of packs that is not saved then stays when the stored packs are the same, as with "Read again" at the top today. If the stored packs changed, or the document cannot be read, it is lost as today; that needs a press, never a filter.

### Decision: place, words and focus

The note stands in the tab of the list, below the filters and above the frame of the list. There the person looks after a filter, and the filter does not move when it comes. It looks like the note about a stale write (caution colours, `text-foreground text-sm`, for the contrast) and is said politely by `app-announced-note`:

- Pack: "This pack may have changed while the page was open. The list of artefacts and the rest of the page may not match. Read again to bring them together."
- Activation: "This activation or one of its packs may have changed while the page was open." and the same two sentences.

"Revisions" is not said: when only a pack changed, the revision of the activation is the same.

While a press is answered, "Reading Charter again…" stands in the place of the sentence, beside the button. A press is answered when facts and list are in and compared, with the question about the pack. A filter does not change the sentence. If the sentence still holds it comes back, so it is said again.

The focus stays on the filter: nothing around it is drawn anew. After a press it stays on the button while Charter is asked. If the note stays, also because something could not be read, so does the focus. When the note goes, the focus goes to the frame of the list by `focusPart()`, named "Artefacts" on a pack and "Effective artefacts" on an activation. It is right below and there in each state. Focus that is elsewhere is left alone.

### Parts

| Point | Change |
|---|---|
| `state/may-differ.ts` (new) | the helper above |
| `state/paged-list.ts` | a signal with the first page's result |
| `state/pack.state.ts` | finds the revision for each first page, sharing the read with `follow`; `mayDiffer`; `reloadAll()` |
| `state/activation.state.ts` | `mayDiffer` |
| `organisms/changed-note.ts` (new), `organisms/index.ts` | the note, its button and the focus |
| `pages/pack.page.ts`, `pages/activation.page.ts` | show it |
| `docs/architecture.md` | the rule, under "Reading again" |

### The base

The code of `claude/mission-one-pack-revision` at `e177463` is taken in (first at `370e350`). Its `revisionOf` reads the pack for a first page; that read is kept for the page, so the note shares it. Its tests stay as they are: at the first load the facts were not there before the list, so without a fingerprint nothing is asked.

`claude/mission-stale-notice-goes` takes the note about a stale write away once the page was read again. Without it that note outlives this button, as it outlives "Read again" today.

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
- **Relevant requirements**: FR-001 to FR-007
- **Affected surfaces**: as above
- **Sequencing/depends-on**: the code of `claude/mission-one-pack-revision`
- **Risks**: open branches change the same two pages; stand-ins in their tests may answer list and facts with marks that do not match, or without a source fingerprint.
