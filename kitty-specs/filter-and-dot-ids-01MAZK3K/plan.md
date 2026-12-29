# Implementation Plan: Filter agreement and ids with a dot

**Branch**: `claude/mission-filter-and-dot-ids` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/filter-and-dot-ids-01MAZK3K/spec.md`

## Summary

Two small repairs, each with tests that fail first. The State filter offers the states of Charter's summary and, when it is not among them, the state the person chose. The host answers the addresses the interface has pages for with the page, whatever dots their ids hold; every other missing file stays a 404.

## Technical Context

**Language/Version**: TypeScript 6.0 with Angular 22.1 (web UI); JavaScript modules on Node 22 (host)
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Vitest 4 through `ng test` with jsdom and `TestBed`; Node's test runner; Chromium for the look at both repairs; the open axe change adds browser checks, run on the merged tree
**Target Platform**: browser UI and a loopback host
**Project Type**: web
**Performance Goals**: no further request to Charter
**Constraints**: small edits that merge with the five open branches; tests in new files
**Scale/Scope**: 3 product files, 1 document, 2 new spec files

## Charter Check

- PC-001, PC-002: the filter names only states Charter gave, in Charter's word, and adds no count.
- PC-003: with a state chosen, a summary that cannot be read no longer looks like "every state". That the page does not say why the summary is missing is older and not repaired here.
- PC-005: the host still only serves and carries; it learns the shape of the page addresses, nothing about packs.
- PC-006: the options are state and stay in `state/`; the page only shows them.
- PC-009, PC-010: red-first tests; `docs/architecture.md` in the same commits.
- PC-014: the brief leaves the look of the repairs to this mission.

No violations.

## Design

| Issue | Change | Not chosen |
|---|---|---|
| #31 | `stateChoices` in `ActivationState`: the summary's states in its order, then the chosen one if it is not among them. The select lists these; the strip of counts keeps using `summaryEntries` | Reset to every state: drops what the person asked for, and after a failed read on no answer. Remember every state ever seen: offers states Charter no longer names. A second reset button: "every state" is that already |
| #32 | `serveStatic` answers with the page for a missing file when the address has no extension, as today, or has the shape of a page address: `packs` or `activations`, then an id, or an id, a kind and an artefact id. The shape is tested on the address as sent, before it is decoded, so an encoded slash never makes a part; a part is any characters but `/`; an address with an encoded slash or backslash is left out | Looking at `Accept` or `Sec-Fetch-Dest`: a missing asset opened by address would get the page. A list of asset folders: the build puts files at the top too, and a list of extensions cannot tell `notes.js` the id from the file. Falling back always: hides a broken build. Everything below `packs` and `activations`: simpler, but answers `/packs/a/b.js`, which is no page |

The file is still looked up first and must lie inside the folder, so no check moves: the change can only turn a 404 into `index.html`. An id with a control character and a dot gets the page too, as one without a dot does today; nothing is read by its name.

The production build puts its scripts, styles, icon and `theme-init.js` at the top and fonts in `media/`. None lies below `packs` or `activations`, and `<base href="/">` keeps relative addresses at the top, so no asset is asked for there.

## Project Structure

### Documentation (this mission)

```
kitty-specs/filter-and-dot-ids-01MAZK3K/
├── spec.md, plan.md, research.md, tasks.md
├── quickstart.md, red-proof.md, landing-review.md
└── traces/              # approach, design decisions, tooling friction
```

No interface to Charter changes, so there is no `contracts/` and no `data-model.md`.

### Source Code (repository root)

```
docs/architecture.md
host/
├── src/server.mjs                                    # #32
└── test/page-addresses.test.mjs                      # new
web-ui/src/app/features/charter/
├── pages/activation.page.ts                          # #31
├── pages/state-filter.spec.ts                        # new
└── state/activation.state.ts                         # #31
```

**Structure Decision**: tests sit beside what they test, in new files whose names the open branches do not use.

## Implementation Concern Map

### IC-01 — The filter agrees with the request

- **Purpose**: show the state the list asks for, and keep the way back open.
- **Relevant requirements**: FR-001, FR-002
- **Affected surfaces**: `state/activation.state.ts`, `pages/activation.page.ts`, `docs/architecture.md`
- **Sequencing/depends-on**: none
- **Risks**: the option of the chosen state moves in the list when the summary changes; a browser may drop its selection while it moves. Checked in Chromium, not only in jsdom.

### IC-02 — Page addresses load

- **Purpose**: give the page for every address the interface has one for.
- **Relevant requirements**: FR-003, FR-004, FR-005
- **Affected surfaces**: `host/src/server.mjs`, `docs/architecture.md`
- **Sequencing/depends-on**: none
- **Risks**: a page added later under another first segment needs its shape here when its id can hold a dot; `docs/architecture.md` says so, and a comment at the rule names `charter.routes.ts`.
