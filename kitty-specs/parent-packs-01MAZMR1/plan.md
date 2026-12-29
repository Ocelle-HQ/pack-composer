# Implementation Plan: Register a pack together with the packs it builds on

**Branch**: `claude/mission-8-parent-packs` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/parent-packs-01MAZMR1/spec.md`

The plan is written for the recommended direction (A). If the operator chooses another, "What changes with another direction" says which parts stand.

## Summary

The Register page gets a list between the press and the first registration. A pure function makes it from the index and what Charter holds. A run sends its entries one after the other with the stream that already follows a single registration, and stops at the first that does not succeed. Everything stays in the Charter feature of the web UI; the host and Charter do not change.

## Technical Context

**Language/Version**: TypeScript, Angular 22 (standalone components, signals), Node.js 22.22 for the host
**Primary Dependencies**: those present: Angular, RxJS, the helm primitives, Tailwind. None is added
**Storage**: N/A; the run lives in the page and is gone when it is left
**Testing**: Vitest through `npm test` in `web-ui`, with the fixture port; Node's test runner in `host`; axe through the setup the axe work brings
**Target Platform**: current browsers, served by the local host
**Project Type**: web (existing `web-ui` and `host`)
**Performance Goals**: the list appears without a request; at most one registration and one status read at a time
**Constraints**: `docs/architecture.md`, the project charter PC-001 to PC-015, WCAG 2 AA, no budget warning
**Scale/Scope**: an index of about 20 packs, lists of 2 to 8; one page

**Base**: `main` once the registration display work is merged (`claude/18-registration-display`). It brings the matching of held packs by descriptor id, refused closures, `stale` and the focus rule this plan builds on. `claude/explorer-fixes` changes four lines of the same state (a refused submit ends following); both are taken as given.

## Charter Check

| Rule | How the plan keeps it |
|---|---|
| PC-001 Charter decides | The list says what the index names; no version is compared, no order worked out, no run blocked on a guess. "Ask Charter for this pack alone" always stays |
| PC-002 Words are Charter's | State, outcome, notices and problems are shown as they came; the page's own words are never put in a badge |
| PC-003 Unavailable is never empty | The list has loading, ready, refused and unavailable; an index that was not read is never "not in the index" |
| PC-004 Never write unseen, never retry | The entries and their preconditions are fixed at the press; a stop ends the run; going on is a new list |
| PC-005 The host only carries | No change in `host/` |
| PC-006 Keep the layers | Pure functions and signals in `state/`, organisms without services, the page connects them |
| PC-007 Accessible | One announcer, a written focus table, axe on every state |
| PC-008 Untrusted content | Index and refusal text is bound as text; an id is matched against the index's ids, never turned into a link or address |
| PC-010 Documentation | `docs/architecture.md` and `README.md` change in the commits that change behaviour |
| PC-014 The operator decides | Three decisions deferred, below |

**One conflict to settle first.** `docs/architecture.md` says "Dependencies are labelled by the names the same offering gives them, nothing more". The list goes further. If the operator agrees, the text becomes:

> **No composition in the frontend.** The offering is shown in Charter's order; what is in force is read per activation from Charter. Dependencies are labelled by the names the same offering gives them. One list goes further, and only this far: before a registration from the index, the page follows the descriptor ids in the index's `depends_on` to the packs Charter does not hold, stops at each held one, and shows them in the order the index publishes. It compares no version with a range, sorts nothing and chooses no version. The person agrees to the list; Charter decides on each pack.

"The index is discovery only; Charter says what is registered" stays true and stays as it is. "Only the registration in hand is shown" becomes "Only the registration or the run in hand is shown".

**Decisions deferred to the operator**

[NEEDS CLARIFICATION: how much one click may do] <!-- decision_id: 01MAZMSNGZGQPDT8R050EW6SX3 -->
[NEEDS CLARIFICATION: whether the page may follow the dependencies an index publishes, and the text above] <!-- decision_id: 01MAZMSSTQYSNMGCZJ0S8BBXVF -->
[NEEDS CLARIFICATION: whether the page may label descriptor ids found in Charter's sentence] <!-- decision_id: 01MAZMSYCYQ2JND7PHS6RHKP28 -->

## Design

```mermaid
stateDiagram-v2
    [*] --> Table
    Table --> Single: Register (nothing listed is missing)
    Table --> List: Register with n others…
    List --> Table: close
    List --> Single: ask Charter for this pack alone
    List --> Run: agree (entries fixed here)
    Run --> Run: Charter says succeeded, send the next
    Run --> Ended: all succeeded
    Run --> Ended: refused, no answer, or stop asked for
    Ended --> List: show what is still missing (new reading, new agreement)
    Ended --> Table: close
```

**The list** is a pure function of the wanted packs, the index, the holdings and the archive address. It walks `depends_on[].descriptor_pack_id`, looks each id up first among what Charter holds, under whatever pack id, then in the index, stops at held packs, and filters the index in its own order by the ids found, so the published order is kept without sorting. An id found in neither becomes an entry of its own, "not in this index", before the first pack that asks for it. Without a descriptor id it falls back to the name, as the table does.

**The table's button** reads "Register with n others…" when that function finds packs that are neither held nor the wanted one, and as today otherwise. An id in no index counts, so the list opens and says so.

**The run** takes a frozen copy: for each entry to send, the source with address and digest, and the precondition. Missing packs get `If-None-Match: *`, the wanted one what `preconditionFor` gives at the press. It never reads the holdings while it goes. They are read once, when it ends.

**Following** is today's stream, taken out of the constructor as a function from request and precondition to `RegistrationInHand`, used by both the single registration and the run. The run goes to the next only on `state: succeeded`. One correction comes with it, for both: a status read that Charter refuses (401, 403, 404, 500) no longer reads as a refused registration but as "no answer: may or may not be registered", with Charter's problem beside it.

**Stop** sets a flag that is looked at before each send. **Leaving** destroys the page's injectable, which ends the stream; the request that is out runs on in Charter.

**One's own pack.** A pure function takes a problem and the index and returns the ids of faults coded `pack_dependency_unknown` or `pack_parent_unresolved` (from `violations`, or the problem itself when there are none), without those in `packs`, each as found, not in the index, or index not read. It looks for descriptor ids by their form, 26 characters of the ULID alphabet. It shows a label and offers the list; it decides nothing else. The form stays mounted and keeps its file.

**Announcing.** The run has one visually hidden `role="status"` element, outside the region that is `aria-live` today. Its rows carry no live role, and `ProblemView`, an alert today, gets an input that turns this off inside a run.

**Focus** follows the table in NFR-001, with the page's present helper that moves focus only if it was lost, and scrolls only for the keyboard.

**The index table** lets "Depends on" wrap and shows each range there, which brings the buttons back on screen.

### Every way a run ends

| What happens | The pack reads | Those after it | Next step the page names |
|---|---|---|---|
| all succeeded | Charter's `succeeded` and outcome | none | browse it, or create an activation |
| request refused (412, 503, …) | refused, with the problem | not sent | what the problem says; for 412: somebody registered it, show the list again |
| accepted, then `refused` | refused, with the problem | not sent | show what is still missing; for `pack_dependency_out_of_range`: asking again gives the same list, link to the guide |
| the request got no answer | no answer | not sent | read again what Charter holds |
| the status could not be read | no answer, with Charter's problem if any | not sent | the same |
| stop asked for | as Charter ends it | not sent | show what is still missing |
| page left | (page gone) | not sent | on return, the table shows what is held |

### What changes with another direction

- **B, one at a time**: the list function, the index table, the own-pack part and the documents stand. The run goes; the list stays on screen and each entry has its own button. About a third less.
- **C, ask Charter first**: the run, following and announcing stand. The list function is replaced by dry runs whose refusals are read for ids, so the third decision becomes a condition. Every archive is fetched twice. About a quarter more.

## Project Structure

### Documentation (this mission)

```
kitty-specs/parent-packs-01MAZMR1/
├── spec.md  plan.md  research.md  data-model.md  quickstart.md
├── design/          # pictures and README
├── checklists/  decisions/  traces/
└── tasks.md         # not made yet
```

### Source Code (repository root)

```
web-ui/src/app/features/charter/
├── state/
│   ├── registration-list.ts        # new: the list, pure
│   ├── registration-follow.ts      # new: following one registration, taken out of registration.state.ts
│   ├── unheld-packs.ts             # new: ids of a "not held" refusal, pure
│   └── registration.state.ts       # the list in hand, the run in hand
├── organisms/
│   ├── registration-list.ts        # new: list and run, one table
│   ├── unheld-packs.ts             # new: below a refusal
│   ├── index-table.ts              # button text, ranges, wrapping
│   ├── registration-status.ts      # a status that could not be read
│   └── problem-view.ts             # an input: do not announce
├── pages/registration.page.ts      # connects them; focus; the announcer
└── testing/fixture-charter-port.ts # answers per pack
docs/architecture.md, README.md
```

**Structure Decision**: the existing Charter feature. No new folder, route or shared component. The graph view (issue #5) shows what the offering holds; this list shows what the index names and is not held. Neither imports the other.

## Implementation Concern Map

### IC-01: Following, taken out and corrected

- **Purpose**: One way to send and follow a registration, for one or many, that never takes an unread status for a refusal.
- **Relevant requirements**: FR-005, FR-006, NFR-005
- **Affected surfaces**: `state/registration-follow.ts`, `state/registration.state.ts`, `organisms/registration-status.ts`
- **Sequencing/depends-on**: none
- **Risks**: moves a stream with many tests; they must pass before the correction is made

### IC-02: The list

- **Purpose**: What would be registered, in order, beside what is held.
- **Relevant requirements**: FR-001, FR-002, FR-011, FR-014, FR-015, C-002
- **Affected surfaces**: `state/registration-list.ts`, `organisms/registration-list.ts`, `organisms/index-table.ts` (FR-017)
- **Sequencing/depends-on**: none
- **Risks**: an index may be odd (circle, missing ids, twice the same name); the walk must end

### IC-03: The run

- **Purpose**: Send what was agreed, one by one, stop rightly and account for every pack.
- **Relevant requirements**: FR-003, FR-004, FR-004a, FR-005 to FR-010, NFR-001, NFR-002, NFR-004
- **Affected surfaces**: `state/registration.state.ts`, `organisms/registration-list.ts`, `organisms/problem-view.ts`, `pages/registration.page.ts`, `docs/architecture.md`, `README.md`
- **Sequencing/depends-on**: IC-01, IC-02
- **Risks**: the costliest failure is here: a precondition taken after the press

### IC-04: One's own pack

- **Purpose**: Say which packs Charter misses for an upload, git or directory registration.
- **Relevant requirements**: FR-012, FR-013
- **Affected surfaces**: `state/unheld-packs.ts`, `organisms/unheld-packs.ts`, `pages/registration.page.ts`
- **Sequencing/depends-on**: IC-02; IC-03 for going on
- **Risks**: depends on the third decision; can be left out without touching the rest

Documentation (FR-016) goes with IC-02 and IC-03, in the same commits.

## Test Strategy

- **Pure functions**: tables of cases for the list (nothing held; some; under another id; another pack on the id; diamond; circle; id in no index; no descriptor id; changed versions give the same list) and for the ids of a refusal (one fault, many, mixed with out of range, `parent_pack`, the dependent's own id, a reworded sentence gives nothing).
- **The run**, against the fixture port with fake time: every row of the table above. The decisive ones: somebody registers pack 3 while pack 1 runs, and pack 3 still goes out as create-only; a refused status read ends as "no answer"; nothing is sent after a stop.
- **The page**: focus after each event of NFR-001; the exact sequence of announced sentences for a full run and for a refused one; axe in list, middle, refusal and end, in both themes.
- **Against the real Charter**: `quickstart.md`, by hand, before landing.

Each test is seen to fail first.

## Rough size

About 650 lines of product code and 1,000 of tests in four work packages (IC-01 to IC-04), one page touched, no host change.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| The page follows dependencies in the index, which `docs/architecture.md` does not allow today | The need of the issue: nobody should work out the order by hand | One at a time (B) still needs to know which pack is next; asking Charter (C) needs ids out of a sentence the contract says not to rely on |
