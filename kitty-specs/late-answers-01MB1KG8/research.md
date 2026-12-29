# Research: The answer to a change stays with its activation

Read and tried on `claude/delete-unreadable` (`95c426d`), which stands on `main` (`8d72e3f`).

## R1 - The cause

`perform()` in `state/activation.state.ts` remembers the id before it asks Charter, but after its `await` it sets `outcome` and reads again without comparing. `act()` in `pages/activation.page.ts` then goes to the list after a done delete. The router keeps the page and its state when only the id in the address changes.

`busy` is one signal for the page, so the lock and "Asking Charter…" go along to the other activation.

`deleteListed()`, new on the base branch, compares the id, but drops the answer, and the lock goes along there too.

## R2 - Leaving the page altogether

The id of the state does not change when the page is left, so comparing it finds nothing. A done delete then takes the person away from whatever page they went to. This is the same fault in the same lines: the page acts without asking whether it still shows the activation. It holds for `deleteListed()` too. Angular's `DestroyRef.destroyed` tells it.

It also matters for the report's own steps: going forward twice, one step at a time, passes the list, so the page of "two" is a new one.

## R3 - What is read when

| The person | Reads |
|---|---|
| goes on to "two" | the reads of "two" start |
| is back on "one" after the answer | the reads of "one" start anew, so they show what the change left |
| is back on "one" before the answer | the reads start, and again after an answer that may have changed something |

In the last case the reads after the answer are dropped if the first ones are still under way; that is older than this change, holds for every change, and `claude/mission-reread-after-change` repairs it. Until then the page may show the old revision, and Charter refuses a change that names it.

## R4 - The same shape elsewhere

| Where | Finding |
|---|---|
| `NewActivationPage.create()` | has it: a created activation takes the person away from the page they went to. Shown with a component test. Reported, not repaired here (C-003) |
| `RegistrationState` | has not: its stream ends with the page, the page has no id in its address and never leaves by itself |
| `pagedList` | has not: it counts its reads and drops the answers of older ones |
| `charterResource` | has not: Angular drops the answer to earlier parameters |

## R5 - Open branches in the same files

`claude/mission-unlisted-roots` changes the line after `this.outcome.set(outcome)` in `perform()`. No open branch sets `busy` or adds another write.

## Review of the specification and the plan

PENDING
