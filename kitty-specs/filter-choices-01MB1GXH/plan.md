# Implementation Plan: Filter choices that Charter answers

**Branch**: `claude/mission-filter-choices` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/filter-choices-01MB1GXH/spec.md`

## Summary

Two small repairs, each with tests that fail first. The State filter offers those names of Charter's summary that are states. A shared Kind filter shows the reading, refused and unavailable states of the kinds and asks again.

## Technical Context

**Language/Version**: TypeScript 6.0 with Angular 22.1
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Vitest 4 through `ng test` with jsdom and `TestBed`; Chromium and axe against a running Charter
**Target Platform**: browser UI
**Project Type**: web
**Performance Goals**: no further request to Charter when the kinds were read
**Constraints**: small edits that merge with the open branches; tests in new files
**Scale/Scope**: 5 product files, 1 of them new, 1 document, 2 new spec files

## Charter Check

- PC-001, PC-002: the filter shows Charter's names in Charter's order. The page adds one fact, which of them are states, and takes it from Charter's contract.
- PC-003: the kinds get their loading, refused and unavailable states.
- PC-006: the new organism takes data in and gives intentions out; the states stay in `state/`.
- PC-007: focus is kept when the message goes; axe is run on the new states.
- PC-009, PC-010: red-first tests; `docs/architecture.md` in the same commits.

No violations.

## Design

### Where the names of the states come from

From Charter's summary, limited to the three names of the contract's `EffectiveArtifactState`. `activation.state.ts` holds those three as a constant that names the contract and its version, as it already does for the kinds with a body (`EFFECTIVE_BODY_KINDS`).

The contract is the source because no read answers the states as data. Charter does serve its contract, but as 1.4 MB of YAML, which would need a YAML parser in the page to learn three words.

| Not chosen | Why |
|---|---|
| Offer the three always, whatever the summary says | A little simpler, and it would work without a summary. But the parent's tests pin that a state Charter's summary does not name is not offered, unless it is the chosen one; those tests stay as they are |
| Leave out `required`, `locked` and `skipped` by name | A new count of Charter would be offered as a state again |
| Learn from the 400 | Sends a request known to be refused, and reads a sentence made for people |

A new state in a later contract would not be offered until the constant names it. That is the safe side: a missing choice, not a refused one.

### The Kind filter

A new organism `kind-filter.ts`, used by both pages in place of their two copies of the select. Inputs: the view of the kinds, the names to offer, the chosen kind (`model`). Output: `retry`. It owns the row of filters: the Kind filter first, then what the page puts beside it (the State filter), then "Reading the kinds" while they are read. Below the row, only when the kinds could not be read:

| Kinds | Below the row |
|---|---|
| refused | Charter's problem in `app-problem-view`, "Charter refused to list the kinds" |
| unavailable | an alert, "The kinds to filter by could not be read.", and the reason: the problem's detail, else the reason of the view |
| both | one button "Try again", and a status line that says "Reading the kinds again…" and, after another failure, "The kinds could still not be read." |

The select stays usable all the time. Without kinds it offers "every kind", which is what the list then shows. The button is the same one for both failures, so focus stays on it when one turns into the other. It is never disabled. When the answer to a press takes the button away, and only then, focus that fell to the body goes to the select.

Whenever the page of an activation reads again ("Read again", after a write, after a stale write), it also reads the kinds if they are not read yet: otherwise the message would outlive its cause.

| Not chosen | Why |
|---|---|
| `app-charter-view-frame` for the message | It says "nothing could be read" above a list that was read, leaves out the reason when Charter gives no problem, and has no button for a refusal |
| The frame around the filter | Hides the filter while the kinds are missing |
| Markup in both pages | The same states and the same focus rule twice |

## Project Structure

### Documentation (this mission)

```
kitty-specs/filter-choices-01MB1GXH/
├── spec.md, plan.md, research.md, tasks.md
├── quickstart.md, red-proof.md, landing-review.md
└── traces/              # approach, design decisions, tooling friction
```

No interface to Charter changes, so there is no `contracts/` and no `data-model.md`.

### Source Code (repository root)

```
docs/architecture.md
web-ui/src/app/features/charter/
├── organisms/index.ts
├── organisms/kind-filter.ts               # new
├── pages/activation.page.ts
├── pages/pack.page.ts
├── pages/state-filter-choices.spec.ts     # new
├── pages/kind-filter.spec.ts              # new
└── state/activation.state.ts
```

**Structure Decision**: tests sit beside the pages they test, in new files whose names the open branches do not use.

## Implementation Concern Map

### IC-01 — States only

- **Purpose**: offer what Charter can be asked for.
- **Relevant requirements**: FR-001, FR-002
- **Affected surfaces**: `state/activation.state.ts`, `docs/architecture.md`
- **Sequencing/depends-on**: none
- **Risks**: the choice of the parent, that the chosen state stays, must hold.

### IC-02 — Kinds that could not be read

- **Purpose**: tell "not read" from "none", and offer the way back.
- **Relevant requirements**: FR-003, FR-004, FR-005, FR-006
- **Affected surfaces**: `organisms/`, both pages, `state/activation.state.ts`, `docs/architecture.md`
- **Sequencing/depends-on**: IC-01, because both change one file and one paragraph
- **Risks**: focus is lost in a browser where jsdom keeps it; the message crowds the filters. Both are looked at in Chromium. On this branch alone axe reports the order of headings in a refusal (`problem-view` has an `h3` below the `h1`), as on every page with a refusal; `claude/15-axe-checks` repairs that, so it is judged on the merged tree.
