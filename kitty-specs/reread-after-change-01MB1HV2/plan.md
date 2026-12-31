# Implementation Plan: A change during a re-read is read again

**Branch**: `claude/mission-reread-after-change` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/reread-after-change-01MB1HV2/spec.md`

## Summary

Five repairs, a commit each. **Reads (#51)**: `charterResource` counts the requests to read and makes the count part of what Angular's resource reads for. A new request then always replaces the one before, and Angular drops the older answer by itself. The next read waits for the one under way, so Charter is asked one at a time. The view keeps the previous answer. **The sign (#53)**: the frame of the sections says "Reading Charter again…" above every state, through one announcer for the whole page. **Presets (#54)**: the same pack ids are the same choice. **Refusals (#55)**: a refused section gets a button, "Read it again". **Presets without packs (#60)**: they show why the packs could not be read, and their button reads the packs.

## Technical Context

**Language/Version**: TypeScript 6.0 with Angular 22.1
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Vitest 4 through `ng test` with jsdom and `TestBed`
**Target Platform**: browser UI
**Project Type**: web
**Performance Goals**: no more requests than before when nothing was under way
**Constraints**: `charter-view.ts` and the frame; one line of one page, which names what was refused on Presets; in `activation.state.ts` only `presets`
**Scale/Scope**: 7 product files, 1 document, 1 extended and 6 new spec files

## Charter Check

- PC-001, PC-003: the page never shows a dropped answer, and says that it is reading while it waits.
- PC-004: nothing is written or sent again by itself. Reads only.
- PC-006: the reads stay in `state/`. The announcer is used by a part of `ui/` that knows no domain word, so organisms keep having no injected services.
- PC-007: axe on the pages that show the note; the focus stays where it is.
- PC-009, PC-010: red-first tests; `docs/architecture.md` in the same commit.
- PC-015: one mechanism, in the one place all users share.

No violations.

## Design

### Decision: one more read after the one under way

| Way | For | Against |
|---|---|---|
| Start anew at once, ignore the older answer | the newest answer comes as early as it can | every press sends its requests on top of those under way: ten presses on an activation are some fifty more. They wait for the same few connections of the browser and for a Charter that is slow already |
| The same, and stop the older request | as above, without the pile | a signal through every read of the port, the adapter and the fixture, which open branches change; Charter may go on working at a stopped request |
| **One more read after the one under way** | at most one under way and one waiting for the same params, however often the button is pressed; one file | the newest answer comes later by what is left of the older read, at most until the host gives up on it; a good older answer is dropped, also when the newer read then fails; who presses during every read sees no answer until they stop |

Chosen: the third. The delay is shown in every state once the sign (#53) is in, the load is bounded, and no user or port changes.

### Parts

| Point | Change |
|---|---|
| Request | `{ params, asked }`, a new object for each call of `reload()`. A request in the gap before Angular takes an answer in counts as well |
| Loader | waits for the read under way if it is for the same params; sends nothing if it was overtaken meanwhile, nothing is chosen any more or the page was left |
| View | the previous answer, marked as refreshing, while the same params are read; it changes once and then not until the newest answer is in, so nothing that depends on it reads again |
| The sign | `app-announced-note` in `ui/`: shows its words and says them through the CDK's one live announcer, which joins equal moments into one. The frame shows it beside its states, so the state below is not built again and keeps the focus |
| `reload()` | takes in the present answer first. Signals are lazy: without it, an answer nobody had looked at yet could not be kept |
| Presets | the ids of the packs become a computed value that is equal when the ids are, as `heldIds` in `RegistrationState` |
| Button | in the frame, below the refusal and outside it, because the refusal is an alert that is read out whole. The words are those the page uses already where something refused is read again. They do not say "try", so they stand beside "not retryable" without contradicting it |

The older answer is not shown even marked as refreshing: what depends on it would be read once more, and what is on screen would change twice.

Not chosen for the sign: `role="status"` on each note, as before for content, because a page with two sections (Connection) would say it twice; an input on the frame to silence it, because every page would have to know which of its sections are read together.

## Project Structure

### Documentation (this mission)

```
kitty-specs/reread-after-change-01MB1HV2/
├── spec.md, plan.md, research.md, tasks.md
├── quickstart.md, red-proof.md, landing-review.md
└── traces/              # approach, design decisions, tooling friction
```

No interface to Charter changes, so there is no `contracts/` and no `data-model.md`.

### Source Code (repository root)

```
docs/architecture.md
web-ui/src/styles.css                          # hides the element the announcer speaks through
web-ui/src/app/ui/
├── announced-note.ts, announced-note.spec.ts  # new
└── index.ts
web-ui/src/app/features/charter/
├── organisms/
│   ├── charter-view-frame.ts
│   └── charter-view-frame.spec.ts          # new
├── pages/
│   ├── activation.page.ts                  # names what was refused on Presets
│   ├── change-while-reading.spec.ts        # new
│   ├── presets-without-packs.spec.ts       # new
│   └── refused-section.spec.ts             # new
└── state/
    ├── activation.state.ts                 # presets
    ├── charter-view.ts
    ├── charter-view.spec.ts                # extended
    └── presets-reread.spec.ts              # new
```

**Structure Decision**: the tests of the mechanism sit with its other tests; what the person sees is tested on the pages, in a new file.

## Implementation Concern Map

### IC-01 — A request to read is never dropped

- **Purpose**: the page ends on an answer read after the latest request.
- **Relevant requirements**: FR-001 to FR-005
- **Affected surfaces**: `state/charter-view.ts`, `docs/architecture.md`
- **Sequencing/depends-on**: none
- **Risks**: every Charter-backed section rests on this function; the whole suite is run here and on the merge with the open branches.

### IC-02 — The page says that it reads again

- **Purpose**: a person can tell that "Try again" and "Read again" do something, in every state.
- **Relevant requirements**: FR-006 to FR-008
- **Affected surfaces**: `ui/announced-note.ts`, `organisms/charter-view-frame.ts`, `styles.css`, `docs/architecture.md`
- **Sequencing/depends-on**: IC-01, only for the shared document
- **Risks**: open branches change the frame a few lines further down; their Register page shows a line of its own above a frame while it reads again.

### IC-03 — The presets stay

- **Purpose**: the promise of the document holds for the presets as well.
- **Relevant requirements**: FR-009
- **Affected surfaces**: `state/activation.state.ts` (the params of `presets` only)
- **Sequencing/depends-on**: IC-01
- **Risks**: open branches change that file elsewhere.

### IC-04 — A refusal can be asked about again

- **Purpose**: a refusal that has gone away does not stay on screen.
- **Relevant requirements**: FR-010, FR-011
- **Affected surfaces**: `organisms/charter-view-frame.ts`, `docs/architecture.md`
- **Sequencing/depends-on**: IC-02
- **Risks**: a caller without a `(retry)` would show a dead button. On `main` every caller has one that reads again.

### IC-05 — The presets say why they are not there

- **Purpose**: what cannot be read does not look as if it were still being read.
- **Relevant requirements**: FR-012
- **Affected surfaces**: `state/activation.state.ts` (`presets` only), one line of `pages/activation.page.ts`, `docs/architecture.md`
- **Sequencing/depends-on**: IC-03, IC-04
- **Risks**: the button there must read the packs, not presets of no packs. The other reads that depend on another were checked: the body of an effective artefact stands on the page only once the artefact is read, and an open branch repairs the holdings on Register.
