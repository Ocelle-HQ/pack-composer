# Implementation Plan: The notice about an old state goes

**Branch**: `claude/mission-stale-notice-goes` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/stale-notice-goes-01MB1THB/spec.md`

## Summary

The state says when the request of a stale notice is met: what the write was made from has been asked for since, and answered. The page then closes the notice in the way it closes every notice. The button in the notice only reads again, like the one at the top.

## Technical Context

**Language/Version**: TypeScript 6.0 with Angular 22.1
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Vitest 4 through `ng test` with jsdom and `TestBed`; Chromium by script for the focus, which jsdom keeps where a browser drops it
**Target Platform**: browser UI
**Project Type**: web
**Performance Goals**: no further request
**Constraints**: the tests of open branches pass unedited
**Scale/Scope**: 3 product files, 1 document, 1 new spec file

## Charter Check

- PC-001: the page says that a state is old only while it is.
- PC-003: a notice stays readable until what it asks for is done.
- PC-004: nothing is read or sent without a press.
- PC-006: the state knows no element; the page connects it with the focus.
- PC-007: the focus is never lost.
- PC-009, PC-010: red-first tests; `docs/architecture.md` in the same commit.
- PC-015: one rule for all buttons.

No violations.

## Design

### The three decisions

| Question | Decision | Why | Not chosen |
|---|---|---|---|
| Does the notice go at the press, or when the new state is shown? | When the activation has been read again | Until then the page does show the old state, so the notice is true. If the reading fails, it is still true, and it must stay | At the press, and back again if it fails: the notice would flicker, be announced twice, and take the focus away for a moment |
| Does the button in the notice follow the same rule? | Yes | It does the same as the button at the top. Today it removes the notice before Charter has answered, so after a failure nothing says any more that the change was not written. While it is read, the sections say "Reading Charter again…" | It keeps closing at the press: two rules for one request |
| What if the activation is read again for another reason? | The same rule, whatever asked for it | The notice is about what the page has read, not about a button. So "Try again" in a section and the button of `claude/mission-load-more-after-change` need to know nothing of it | A call in `reloadAll()`: it does not know how the reading ends, and a section reads without it |

After a change of the person's own the page reads again too. Then the notice of that change is there already, in place of the stale one, and the rule does not concern it.

### What counts as "read again"

The answer to a reading that was **asked for after the notice was shown**. `charterResource` counts the calls of `reload()`, and a view that is not refreshing answers the last one: older answers are dropped. The state remembers the count when it tells an outcome.

| Case | What the rule gives |
|---|---|
| A reading was under way when the change was refused | Its answer can be from before the other change. The notice stays |
| The refusal is told when the person comes back to the activation | The page reads it then because it is shown, not because of a `reload()`. The notice is told, as `late-answers.spec.ts` asks |
| The same revision comes back | The notice goes. Comparing revisions would leave it for ever |

Which reading:

- **The activation**, because it gives the revision that a change names. Not the counts or the list of artefacts: with those the notice would hang on parts that can fail by themselves.
- **For a delete at the revision of Charter's list, the list as well**, because the activation stays unreadable and the revision comes from there. Both must have been asked and answered. The list alone is not enough while the activation is still being read, and the activation refused once more is not enough without a new list.

### Parts

| Point | Change |
|---|---|
| `charter-view.ts` | `reloads`, a signal: how often `reload()` was called |
| `activation.state.ts` | `tell()` sets the outcome and remembers both counts; `staleReread`, a computed signal, is the rule |
| `activation.page.ts` | an effect calls `closeNotice()` when `staleReread` is true. `closeNotice()` acts on the focus only if that is in the notice. The button in the notice calls `reloadAll()`; `rereadAfterStale()` goes |
| `docs/architecture.md` | the rule, beside the one for a `412`; the line on the focus after a closed notice is still true |

Until now only buttons in the notice called `closeNotice()`, so it was enough to ask whether anything had the focus. Now it must ask whether the notice has it. So "Read again" keeps it, "Read it again" hands it to the chosen tab, and the focus on "Try again" in a section is left to the frame of that section, which acts later in the same drawing. The page closes the notice, not the state, because `closeNotice()` must look at the focus while the notice is still drawn. A repair after the state had removed it would come too late.

Not chosen: an outcome that is derived and hides itself. It would come back at the next refresh unless it remembered that it was hidden, and the focus would be gone.

### For whoever merges second

`claude/mission-load-more-after-change` adds `loadMore()` to the state and calls `reloadAll()`. Nothing to do.

## Known limits

- A stale change, then a "Read again" that finds the activation gone or unreadable: the notice stays above the refusal until it is dismissed. That is what the brief asks, and nothing was written indeed.
- Charter refuses to read the activation, a delete from the list was stale, and a section's own button then reads the activation twice, first without an answer. The list is read afresh by that, but not asked for by `reload()`, so the notice stays until "Read again". That errs on the side of the notice; to avoid it would cost requests.
- Register has the same fault. It is reported and not repaired here.

## Project Structure

### Documentation (this mission)

```
kitty-specs/stale-notice-goes-01MB1THB/
├── spec.md, plan.md, research.md, tasks.md
├── red-proof.md, landing-review.md
└── traces/              # approach, design decisions, tooling friction
```

No interface to Charter changes, so there is no `contracts/`, no `data-model.md` and no `quickstart.md`.

### Source Code (repository root)

```
docs/architecture.md
web-ui/src/app/features/charter/
├── pages/
│   ├── activation.page.ts
│   └── stale-notice.spec.ts        # new
└── state/
    ├── activation.state.ts
    └── charter-view.ts
```

**Structure Decision**: a new spec file, because open branches add to the existing ones.

## Implementation Concern Map

### IC-01 — The notice goes when its request is met

- **Purpose**: no notice about an old state beside a new one, and none lost while it is true.
- **Relevant requirements**: FR-001 to FR-004
- **Affected surfaces**: as above
- **Sequencing/depends-on**: none
- **Risks**: another notice is closed; the focus moves although it was elsewhere; the notice goes on an answer that is older than the refusal.
