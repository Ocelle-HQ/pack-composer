# Implementation Plan: The answer to a change stays with its activation

**Branch**: `claude/mission-late-answers` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/late-answers-01MB1KG8/spec.md`

## Summary

After Charter's answer the state asks whether the page still shows the activation it wrote to. If not, it keeps the answer for that activation and reports nothing, so the page neither tells it nor leaves. When the page shows that activation again, it tells it. What is in flight is kept for each activation.

## Technical Context

**Language/Version**: TypeScript 6.0 with Angular 22.1
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Vitest 4 through `ng test` with jsdom and the real router; Chromium
**Target Platform**: browser UI
**Project Type**: web
**Performance Goals**: no further request
**Constraints**: small edits that merge with 12 open branches; tests in a new file
**Scale/Scope**: 1 product file, 1 document, 1 new spec file

## Charter Check

- PC-001, PC-002: Charter's answer is told as before, only in the right place.
- PC-003: the page of an activation says that Charter is asked only when it was asked about that one.
- PC-004: every change names the revision read for its own activation; one change at a time for each activation; nothing is sent again.
- PC-006: the state decides; the page stays as it is.
- PC-009, PC-010: red-first tests; the document in the same commit.
- PC-015: one file.

No violations.

## Design

All in `state/activation.state.ts`.

| Question | Decision | Not chosen |
|---|---|---|
| Is the activation still shown? | `keepIfLeft(id, outcome)` after the `await` of `perform()` and `deleteListed()`: true when the id is no longer the one shown, or the page is destroyed. Then both return null, and the page, which leaves only after a done delete it is told of, stays | the check in the page: it would be a second one, and the state would still set the notice |
| What becomes of the answer? | it is kept by id (`untold`) and becomes `outcome` when `select()` shows that id again. `select()` cleared `outcome` before, so an answer read there is told once | dropping it, as `deleteListed()` did: a refusal would be lost without a word. A notice on the other page that names the activation: it is what the report complains of, and it would take the place of that page's own answer |
| `busy` | derived: the intention in flight for the id shown, from a map by id. The other activation is free; the one asked about stays locked, also after the person comes back | one lock for the page: it locks "two" as long as Charter is silent, and says "Asking Charter…" where nothing was asked |
| Reading again | only when the activation is shown. Otherwise the reads start anew when it is shown again (R3) | reading "two" again: nothing changed there |
| Back before the answer | nothing special: the ids are equal again, so all is as without the detour | |
| The page is left | the answer is lost with the page. The next page reads what Charter holds now | a store beside the pages: `docs/architecture.md` rules it out |

`docs/architecture.md`: one sentence in "Writes are intentions".

One product commit.

## Known limits

- When the page was left altogether, nothing tells how the change ended (C-002).
- Between the change of the address and the page's next update, a moment within one frame, an answer still counts for the activation that is on the screen.

## Project Structure

### Documentation (this mission)

```
kitty-specs/late-answers-01MB1KG8/
├── spec.md, plan.md, research.md, tasks.md
├── red-proof.md, landing-review.md
└── traces/              # approach, design decisions, tooling friction
```

No interface to Charter changes, so there is no `contracts/`, no `data-model.md` and no `quickstart.md`: the report has the steps.

### Source Code (repository root)

```
docs/architecture.md
web-ui/src/app/features/charter/
├── pages/late-answers.spec.ts               # new
└── state/activation.state.ts
```

**Structure Decision**: the tests are in a new file whose name no open branch uses.

## Implementation Concern Map

### IC-01 — An answer belongs to its activation

- **Purpose**: the page says of an activation only what Charter answered about it.
- **Relevant requirements**: FR-001 to FR-005
- **Affected surfaces**: the files above
- **Sequencing/depends-on**: none
- **Risks**: an answer lost; a second change of the same activation sent while the first is awaited.
