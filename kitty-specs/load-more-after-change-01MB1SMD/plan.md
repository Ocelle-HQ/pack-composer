# Implementation Plan: Load more after a change

**Branch**: `claude/mission-load-more-after-change` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/load-more-after-change-01MB1SMD/spec.md`

## Summary

A paged list that is refused a place forgets it. The page then says that Charter does not continue the list from here, on an activation also that a change may be the reason, and its one button reads the list again from the start, in the way the list already has for that, and brings the next rows as well. On the page of an activation the button reads the rest of the page again too. Everything else stays as it is.

## Technical Context

**Language/Version**: TypeScript 6.0 with Angular 22.1
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Vitest 4 through `ng test` with jsdom and `TestBed`; Chromium by script against a stand-in for Charter
**Target Platform**: browser UI
**Project Type**: web
**Performance Goals**: no request without a press
**Constraints**: the explanation of a refusal is never read by the page
**Scale/Scope**: 4 or 5 product files, 1 document, 2 new spec files, 4 existing spec files with a changed example, label or step

## Charter Check

- PC-001, PC-002: Charter's refusal is shown as it came. The sentence beside it is ours and stands outside it.
- PC-003: the rows stay, and the page says why there are no more.
- PC-004: nothing is sent again by itself.
- PC-006: the state decides, the organism shows, the page connects them.
- PC-009, PC-010: red-first tests; `docs/architecture.md` in the same commit.
- PC-015: one flag in the list; no second way to read again.

No violations.

## Design

### Decision: what counts as a refused place

A later page that Charter refuses with **status 400 and no code**.

| What a 400 without a code can mean here | Can it happen? | Does reading from the start help? |
|---|---|---|
| the activation or one of its packs has changed | yes, this is the bug | yes |
| the filter is another one | no: a place is only used with the filter it came with | yes |
| the place is malformed | hardly: it goes back as Charter gave it. After an update of Charter, perhaps | yes |
| the page size is out of range | no: only a re-read names one, within what the contract allows | not needed |

So all of them are treated alike: the place is of no use any more, and the start of the list is. The page does not need to know which it was, and says only what is true of each: Charter does not continue the list from here. On an activation it adds that the activation or one of its packs may have changed: "may", because the contract gives the page no way to be sure. On a pack it does not, because there a change is no reason.

Not chosen:

- *Read Charter's explanation.* It does tell the cases apart today, but the contract says that a client never goes by it. It is shown, not used.
- *Compare the revision.* A read of the activation would show whether it changed, but not whether a pack did, costs a request, and would change nothing about what helps.
- *Every refusal is a refused place.* A 401, 403, 404 or 500 says nothing about the place. After a new token or a passing fault the same place works, and the rows need not be read again.
- *Only the lists of activations.* The contract gives a pack's list the same 400 for a place that it cannot use. One rule for both is less.

### Decision: a button, not a silent new start

The page could read the list again by itself. It does not: the rows on screen would change under the person who asked only for more, and a Charter that refuses every place would be asked for ever. One press, one attempt.

### Decision: what the button reads

On the page of an activation it reads the list, and once the new rows are in, all that "Read again" at the top reads. The page has just learned that the activation may have changed. With only the list read again, the new rows would stand below the old revision and the old counts, and beside buttons that follow the old document. A write would then name the old revision, which Charter refuses, so nothing would be lost, but the page would look as if all of it were of one age.

"Once the new rows are in", because a Charter that cannot be reached would otherwise take the revision, the counts and the buttons off the page, and "Try again" in the section would bring back only the list. The list remembers that it owes this while the person goes on with the same new start: `retry()`, the button of the section, keeps the memory. Another choice and `reload()`, by which the owner reads everything again, end it.

On the page of a pack it reads the list.

The button says "Read the list again", because that is what it is for; that the revision and the counts follow is what "Read again" at the top does too. With `claude/unlisted-roots` an unfinished choice of packs starts anew when the stored packs changed, as it does with "Read again".

### Decision: the way of the base, with one rule

`claude/mission-list-keeps-pages` already starts a list anew from the button below it, when a re-read stopped half-way: `start(current, true, true)`. Old rows, reason and button stay until the new rows are in, they are replaced as a whole, and the focus goes to the first row that was not there before. This mission uses that for every later page, so there is one way.

The rule when to do so becomes one as well: after a refused place, and only then. The base does it only after a re-read that stopped half-way, and remembers that in `inPart`; that memory goes.

The press was made to get more. So the new reading asks for one page more than is shown, in the size in which Charter gave its pages. After a re-read that stopped half-way the list already wants more than it shows, and nothing is added. The number of rows wanted grows once for each press at most.

### Parts

| Point | Change |
|---|---|
| `paged-list.ts` | `startsOver`, computed from the view of the later page: refused, 400, no code. `loadMore()` then starts the list anew as above. `inPart` goes. An option `startedOver` tells the owner of the list once the new rows are in |
| `activation.state.ts` | uses that option to read the rest of the page again; `reloadAll()` is that and the list. So `loadMore()` of the list is still the only way to ask, and no page can choose the wrong one |
| `later-page.ts` | an input `startsOver`: the sentence above Charter's refusal, as an `app-announced-note`, and "Read the list again" on the button; an input `possibleReason` for what the page knows of the possible reason |
| Pages of an activation and of a pack | hand `startsOver` on; that of an activation gives the reason |
| `docs/architecture.md` | the rule for later pages |

The sentence: "Charter does not continue this list from here.", and on an activation also "The activation or one of its packs may have changed." It is said to screen readers, because Charter's refusal, an alert, does not hold it. While the list is read again "Reading Charter again…" stands in its place, so that it is said again if Charter refuses again. The refusal and the button stay.

### Expectations that change

Tests that use a 400 without a code as an example of any refusal expect the same place again. That is the behaviour that is meant to change. Their example becomes a refusal that keeps it, with a code or another status; what they assert stays. New tests hold the 400 without a code. `research.md` lists them; those on other branches are listed for whoever merges.

## Project Structure

### Documentation (this mission)

```
kitty-specs/load-more-after-change-01MB1SMD/
├── spec.md, plan.md, research.md, tasks.md
├── quickstart.md, red-proof.md, landing-review.md
└── traces/              # approach, design decisions, tooling friction
```

No interface to Charter changes, so there is no `contracts/` and no `data-model.md`.

### Source Code (repository root)

```
docs/architecture.md
web-ui/src/app/features/charter/
├── organisms/later-page.ts
├── pages/
│   ├── activation.page.ts, pack.page.ts
│   ├── changed-row-stays.spec.ts           # label changed
│   ├── later-page.spec.ts                  # example changed
│   └── list-starts-over.spec.ts            # new
└── state/
    ├── activation.state.ts
    ├── paged-list.ts
    ├── paged-list-again.spec.ts            # example changed
    ├── paged-list-keeps-rows.spec.ts       # one step changed
    └── paged-list-starts-over.spec.ts      # new
```

## Implementation Concern Map

### IC-01 — A list that lost its place starts over

- **Purpose**: "Load more" after a change leads on.
- **Relevant requirements**: FR-001 to FR-005
- **Affected surfaces**: as above
- **Sequencing/depends-on**: the code of `claude/mission-list-keeps-pages`
- **Risks**: the same lines change on that branch and on `claude/explorer-fixes`; tests of open branches use the 400 as an example.
