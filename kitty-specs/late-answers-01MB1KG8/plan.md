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
**Constraints**: small edits that merge with 12 open branches; tests in new files
**Scale/Scope**: 3 product files, 1 document, 2 new spec files

## Charter Check

- PC-001, PC-002: Charter's answer is told as before, only in the right place.
- PC-003: the page of an activation says that Charter is asked only when it was asked about that one.
- PC-004: every change names the revision read for its own activation; one change at a time for each activation while the page goes on; nothing is sent again.
- PC-006: the state decides what is told; the page decides whether to leave, as before.
- PC-009, PC-010: red-first tests; the document in the same commit.
- PC-015: three files.

No violations.

## Design

In `state/activation.state.ts`; the parts of the pages are named.

| Question | Decision | Not chosen |
|---|---|---|
| Is the activation still shown? | `keepIfLeft(id, outcome)` after the `await` of `perform()` and `deleteListed()`: true when the id is no longer the one shown, or the page is destroyed. Then both return null, and the page, which leaves only after a done delete it is told of, stays | only the check in the page: the state would still set the notice |
| Is the person on their way? | the page leaves after a done delete only when the router has no navigation under way (`Router.currentNavigation()`). Every page is loaded when it is first asked for, and until then this one is still there | |
| What becomes of the answer? | it is kept by id (`untold`) and becomes `outcome` when `select()` shows that id again. `select()` cleared `outcome` before, so an answer read there is told once | dropping it, as `deleteListed()` did: a refusal would be lost without a word. A notice on the other page that names the activation: it is what the report complains of, and it would take the place of that page's own answer |
| `busy` | derived: the intention in flight for the id shown, from a map by id. The other activation is free; the one asked about stays locked, also after the person comes back | one lock for the page: it locks "two" as long as Charter is silent, and says "Asking Charter…" where nothing was asked |
| Reading again | only when the activation is shown. Otherwise the reads start anew when it is shown again (R3) | reading "two" again: nothing changed there |
| Back before the answer | nothing special: the ids are equal again, so all is as without the detour | |
| The page is left | the answer is lost with the page, as before. The next page reads what Charter holds now | a store beside the pages: `docs/architecture.md` rules it out |
| The confirmation (`activation.page.ts`) | it closes whenever the address names another activation | keeping the activation it was opened for beside the target that an unread activation has: closing it is enough, and the effect runs before the page is drawn again |
| Creating (`new-activation.page.ts`) | an effect goes to the new activation. It ends with the page, and it waits while a navigation is under way, so it goes on if that one never came. Until it goes on, the page stays locked | dropping the answer while a navigation is under way: this page shows no word of a done create, so the person might create it twice. The page of an activation says that the delete is done, so there it is enough not to leave |

`docs/architecture.md`: "Writes are intentions" says where an answer is told, and that a page leads on only the person who is still there.

Two product commits: the activation page (#58) and creating (#59).

## Known limits

- When the page was left altogether, nothing tells how the change ended (C-003). The usual way from one activation to another passes the list, so this is common. It was so before, and so for a refused create. The orchestrator decided to leave it to #61.
- An answer that comes during the switch itself, before the other activation is drawn, counts for the one still on the screen and is not told again on return. The switch takes milliseconds. A done delete does not lead away in that moment: the page compares the address.
- A delete is done while another page is loading, and that page never comes: the person stays, the page says that the delete is done, and still shows what it had read. A further change names the old revision, so Charter refuses it.
- When the page of a created activation cannot itself be loaded, "New activation" is free again and does not say that it was created. Trying again for ever would be worse.
- On return, "Read it again" and "Read the activation again before deciding" ask for what the page has just done. The words are kept: they do no harm, and new words are the operator's decision.
- When the notices of two activations have the same words, going from one to the other changes nothing in the live region, so a screen reader does not say the second one.
- An answer that comes while the first read after the return is under way does not start another (R3).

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
├── pages/activation.page.ts
├── pages/late-answers.spec.ts               # new
├── pages/late-create.spec.ts                # new
├── pages/new-activation.page.ts
└── state/activation.state.ts
```

**Structure Decision**: the tests are in new files whose names no open branch uses.

## Implementation Concern Map

### IC-01 — An answer belongs to its activation

- **Purpose**: the page says of an activation only what Charter answered about it.
- **Relevant requirements**: FR-001 to FR-007
- **Affected surfaces**: the files above
- **Sequencing/depends-on**: none
- **Risks**: an answer lost; a second change of the same activation sent while the first is awaited.
