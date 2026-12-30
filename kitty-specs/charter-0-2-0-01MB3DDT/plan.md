# Implementation Plan: Work with Charter 0.2.0

**Branch**: `claude/mission-charter-0-2-0` | **Date**: 2026-12-30 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/charter-0-2-0-01MB3DDT/spec.md`

## Summary

Three places take something of rc.10 for granted: the address of an item's standing, the name of the link to it, and that an answer holds one member beside those they know. Each follows Charter's answer instead. The version, README, the architecture page and the fixtures then name and answer as 0.2.0.

## Technical Context

**Language/Version**: TypeScript 6.0 with Angular 22.1
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Vitest 4 through `ng test` with jsdom and `TestBed`; Chromium against the released services `0.2.0` and `0.1.0-rc.10`
**Target Platform**: browser UI
**Project Type**: web
**Performance Goals**: no further request with 0.2.0, except for an asset; one more per item page with rc.10
**Constraints**: small edits beside lines that open branches change; new tests in files whose names no open branch uses
**Scale/Scope**: 7 product files, 2 documents, 4 new spec files

## Charter Check

- PC-001: Charter's answer decides which read serves an item and whether its name is a link. No version switch, no new list of kinds.
- PC-002: `partial`, refusals and codes are shown in Charter's words.
- PC-003: a read that goes unanswered is unavailable and never taken for "not served"; an answer that is not whole says so.
- PC-005: the host changes in nothing. It already forwards every read.
- PC-006: which address serves a read is the adapter's; the port, the state and the pages do not know of it.
- PC-007: axe on every page that changes, light and dark, at 320 px and with text at 200%.
- PC-009, PC-010: red-first tests; README and `docs/architecture.md` in the commit that changes the behaviour.
- PC-015: one method, one condition, one member.

No violations.

## Design

| Part | Change | Not chosen |
|---|---|---|
| `charter-http.adapter.ts`, `effectiveArtifact` | ask `…/meta`. When it is refused with `404` and no code, or with `kind_not_found`, ask the item's own address, as today. Its refusal is given back, unless it is a `404` without a code as well: then the first | the version of `GET /info`: C-001, and it says nothing of assets. A list of the kinds with an own read: C-001. Reading the item's row in the list for its links: the list has pages and no filter by id. A second method of the port: the state would then know Charter's addresses |
| `state/activation.state.ts`, the body | unchanged: own read for agent profile, skill and mission type, else the pack's | following the `effective-artifact` link for glossary and routing catalog too: their pages would change with rc.10; listed in the inventory |
| `effective-table.ts` | link when the item links `meta` or `effective-artifact` | `meta` alone: with rc.10 no name would be a link |
| `artifact-body.ts` | the body is the member the kind names (`agent_profile` → `agentProfile`), as the contract defines the envelope. Members beside it that the page does not know are shown after it, under "Also in Charter's answer", without those the page's header shows (the standing). The page's title comes from the same member (`artifact.page.ts`, `titleOf`). So a further new member breaks nothing. `completeness` is known: a word other than `complete` is said in one line above the body: "Charter calls this answer partial, not complete." | showing `complete` on every page: it says nothing. Only adding `completeness` to the members that are no body: the next new member would break every page again |
| `charter.models.ts` | `completeness` on the envelope; the pinned version | |
| `README.md`, `docs/architecture.md` | version, jar and tag; the rule for an item's two reads and the rule for the body, both in the bullet "No list of kinds that decides…", which no open branch touches; the sentence on links | |
| Fixture port | items link `meta`, and `effective-artifact` only where 0.2.0 does; the envelope and the offering carry `completeness`; a pack's artefact answers its body under the member its kind names, not `directive` for every kind; the versions. Three open branches add a mission type's body to the same method: on a conflict keep theirs, use the named member for the rest and add `completeness` | |

Why a `404` without a code is taken for "not served": the contract gives every `404` of the service's own reads a code. Both releases answer an address they do not have with `{"title": "Not Found", "status": 404}`. `artifact_not_found` and `activation_not_found` are answers about the item and end the matter.

Four product commits, each green by itself: the item's standing, the links, the completeness, the version.

## Project Structure

### Documentation (this mission)

```
kitty-specs/charter-0-2-0-01MB3DDT/
├── spec.md, plan.md, research.md, tasks.md
├── research/inventory.md, research/graph-view.patch
├── quickstart.md, red-proof.md, landing-review.md
├── design/              # pictures before and after
└── traces/              # approach, design decisions, tooling friction
```

Charter's interface is Charter's; Pack Composer publishes none, so there is no `contracts/` and no `data-model.md`.

### Source Code (repository root)

```
README.md
docs/architecture.md
web-ui/src/app/app.spec.ts                   # states the old version; changed
web-ui/src/app/features/charter/
├── data-access/charter-http.adapter.ts
├── data-access/charter.models.ts
├── data-access/effective-standing.spec.ts   # new
├── organisms/artifact-body.ts
├── organisms/artifact-body.spec.ts          # new
├── organisms/effective-table.ts
├── organisms/effective-table.spec.ts        # states the old link; changed
├── pages/artifact.page.ts
├── pages/item-page.spec.ts                  # new
├── pages/connection-version.spec.ts         # new
└── testing/fixture-charter-port.ts
```

## Implementation Concern Map

### IC-01 — Follow what Charter answers

- **Purpose**: an item can be found, opened and read with either Charter.
- **Relevant requirements**: FR-001 to FR-008
- **Affected surfaces**: the files above
- **Sequencing/depends-on**: none
- **Risks**: an unanswered read taken for "not served"; a refusal about the item hidden by the second read; a changed fixture that breaks a spec of an open branch.

## Added after the first package: the lifecycle (FR-009) and the review's five points

- **Relevant requirements**: FR-009; FR-005, FR-007 and FR-008 for the review's points
- `mission-type-definition.ts` and `artifact-body.ts` read `workPackageLifecycle`. What stands inside it goes on through the generic display, which shows every member by its own name. The members of a step that the component reads (`id`, `title`, `onDemand`, `transitions` with `event`, `to` and `guards`) were compared with the schemas at both tags: they are right.
- One commit of its own, on top of the four. The review's points are test and wording changes to those four, and are folded into them on the branch that is handed over.
