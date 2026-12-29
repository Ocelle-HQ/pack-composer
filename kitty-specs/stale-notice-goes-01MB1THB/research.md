# Research: The notice about an old state goes

## Reproduced

A page test on the base: Exclude is answered with 412, "Read again" is pressed, Charter answers with a new revision. The notice is still there. After "Read it again" it is gone at once; when Charter cannot be reached then, nothing says any more that the change was not written.

## Cause

`reloadAll()` in `state/activation.state.ts` reads and leaves `outcome` alone. Only `rereadAfterStale()` in `pages/activation.page.ts`, the button in the notice, clears it, and does so before it reads.

## Who reads the activation again

| Where | How |
|---|---|
| "Read again" at the top | `reloadAll()` |
| "Read it again" in the notice | `closeNotice()`, then `reloadAll()` |
| after a change that may have changed something | `reloadAll()`, with the new outcome in place |
| "Try again" and "Read it again" under Document | `activation.reload()` |
| `claude/mission-load-more-after-change`, below the list (planned) | `reloadAll()` |

## Who sets the outcome

`select()`, `perform()` and `deleteListed()` in the state, and `closeNotice()` in the page. A 412 is the only outcome after which the page does not read again by itself, besides other refusals below 500.

## Register

`RegistrationState.reread()` reads the holdings and leaves `stale` in the registration in hand, so its notice stays for good, also after its own button. Shown with a throwaway test on `claude/no-false-replace`; reported to the orchestrator on 2026-12-29.

## Review of the spec, the plan and the tasks

A fresh reviewer, with the prototype at hand. The rule and the three decisions are sound; one change was needed.

| Finding | Outcome |
|---|---|
| The notice goes while the focus is on "Try again" in a section: the page puts it on the chosen tab before the section can take it | `closeNotice()` acts only if the notice has the focus; two tests |
| The list is read afresh without `reload()`: the notice stays | a known limit |
| A second change while the activation is being read again | an edge case and a test |
| `tell()` makes the page's effect depend on the counts | read `untracked` |
| No test for the open confirmation | one |

## Prototype

With the change as planned, in a separate copy: 15 of the 21 new tests of that time fail before and all pass after; all 284 tests of the base pass unedited.
