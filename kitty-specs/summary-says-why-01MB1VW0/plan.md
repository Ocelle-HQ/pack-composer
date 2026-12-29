# Implementation Plan: An activation says why its facts are missing

**Branch**: `claude/mission-summary-says-why` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/summary-says-why-01MB1VW0/spec.md`

## Summary

The revision and the fingerprint at the top of an activation get the frame that every section has. A heading above it names what is missing, the counts too. When the read of the activation failed for the same reason, the top points to the Document section and does not repeat it. It decides that once both are answered.

## Technical Context

**Language/Version**: TypeScript 6.0 with Angular 22.1
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Vitest 4 through `ng test` with jsdom and `TestBed`; Chromium by script for the layout and axe
**Target Platform**: browser UI
**Project Type**: web
**Performance Goals**: no more requests than before
**Constraints**: no new component; the frame itself does not change
**Scale/Scope**: 3 product files changed, 1 document, 1 new spec file

## Charter Check

- PC-001, PC-002: the reason is Charter's, shown by the frame as it came.
- PC-003: this is the one Charter-backed part of the page that did not say which state it is in.
- PC-004: nothing is asked without a press.
- PC-006: the state decides what the top shows, the page connects it to the frame.
- PC-009, PC-010: red-first tests; `docs/architecture.md` in the same commit.
- PC-015: the existing frame, in one place.

No violations.

## Design

### Decision: one frame, in the place of the revision and the fingerprint

The facts stand in two places: revision and fingerprint under the name, the counts above the tabs. One read gives both, so one frame stands for both, around the first. The heading names all that is missing. A frame around the counts too would show the reason twice.

The frame stands there in every state, so its rule for the focus holds: after the button, the focus goes to the facts, or to the button that asks now.

The heading is an `h2`. Without one, the reason of a refusal, an `h3`, would follow the `h1`, which axe reports.

Not chosen: a frame below the header, across the page. Either the facts move out of the header, and the page looks different when all is well, or the frame stands only for the failure, and the focus is lost when it goes.

### Decision: what the top shows

| Summary | Top |
|---|---|
| read for the first time | "Loading", in one line; the facts take two |
| there | the facts |
| there, and read again | the facts, without the note "Reading Charter again…". It would move the whole page by a line, twice at each "Read again". Every section below has the note, and screen readers hear it once for the page |
| failed | heading, reason, button |
| failed, and read again | the same, with the note above the reason |
| failed for the same reason as the activation | heading, and "The Document section says why.", also while both are read again; "Loading" as soon as the Document section no longer gives that reason |
| failed, the activation not yet answered | "Loading" the first time; the facts that were there, with the note; in the place of a reason, the new one at once |

### Decision: when the reason is not repeated

When the read of the activation, which the Document section shows, failed too and all that is shown of the reason is equal. The section always exists, so the words help whichever section is open. `failedAlike()` in `charter-view.ts` compares status, source, and the problem without `type` and `instance`, which are not shown; the reason of an unavailable view counts only from the host, because only then the frame shows it.

The view for the top, `facts`, is a `linkedSignal` over both reads, as the view of each read is one over its answers. While it waits it keeps what it had for this activation as long as that is true, also when the activation was never answered yet. So no order of answers makes a reason appear and go where none stood: not when the activation is answered last, and not when it recovers first. Accepted: if the activation hangs on the first load, the top says "Loading" although the failure of the facts is known. To show every failure at once would be simpler, but in an ordinary outage a box of 200 pixels would come and go. The counts come from the same view, so they do not go before the reason is there. The note that something is read again stands at the top when a reason stands there and the facts are read again, and when facts stand there whose own read has failed.

In the case of the same reason the view is ready without data, and the words that point to the Document section are the content of the frame. So the focus lands on words.

Not chosen: to compare with the section that is open. The top would grow and shrink with each change of the tab. To compare with the list in the Effective section: its first read is the same request, so the top would never say why in the case that the issue describes.

Accepted: when the activation is answered long after the facts failed, the top says for that long that it loads. The Document section says the same.

### Decision: the buttons keep their place

A long reason would push "Read again" and "Delete" below it. While the facts are missing, the left part of the header shares the row and wraps only when less than 20rem are left for it. When all is well, nothing changes.

### Decision: the State filter

Not changed. It loses its choices with the counts. That it then shows "every state" while the list is filtered by another is repaired by `claude/filter-choices`; doing it here as well would be a conflict.

### Parts

| Point | Change |
|---|---|
| `state/charter-view.ts` | `failedAlike(a, b)` |
| `state/activation.state.ts` | `facts`, the view for the top, and the counts from it |
| `pages/activation.page.ts` | frame and heading in the header |
| `docs/architecture.md` | one point under "Reading again" |

## Project Structure

### Documentation (this mission)

```
kitty-specs/summary-says-why-01MB1VW0/
├── spec.md, plan.md, research.md, tasks.md
├── quickstart.md, red-proof.md, landing-review.md
├── design/              # pictures before and after, light and dark
└── traces/              # approach, design decisions, tooling friction
```

No interface to Charter changes, so there is no `contracts/` and no `data-model.md`.

### Source Code (repository root)

```
docs/architecture.md
web-ui/src/app/features/charter/
├── pages/
│   ├── activation.page.ts
│   └── activation-facts.spec.ts            # new
└── state/
    ├── activation.state.ts
    └── charter-view.ts
```

**Structure Decision**: a new spec file, because open branches add to the existing ones.

## Implementation Concern Map

### IC-01 — The top of an activation is a view

- **Purpose**: the facts are there, or the page says why not.
- **Relevant requirements**: FR-001 to FR-006
- **Affected surfaces**: the files above
- **Sequencing/depends-on**: none
- **Risks**: `claude/enlarged-text` changes the class of the same list and of the header, `claude/5-graph-view` adds a link beside the buttons, `claude/late-answers` and `claude/mission-focus-while-changing` change the button "Delete", add a section below the header, and import beside this change in `activation.state.ts`. All are lines next to these; both sides are kept.
