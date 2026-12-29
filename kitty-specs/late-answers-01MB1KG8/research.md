# Research: The answer to a change stays with its activation

Read and tried on `claude/delete-unreadable` (`95c426d`, later `62a703e`), which stands on `main` (`8d72e3f`).

## R1 - The cause

`perform()` in `state/activation.state.ts` remembers the id before it asks Charter, but after its `await` it sets `outcome` and reads again without comparing. `act()` in `pages/activation.page.ts` then goes to the list after a done delete. The router keeps the page and its state when only the id in the address changes.

`busy` is one signal for the page, so the lock and "Asking Charter…" go along to the other activation.

`deleteListed()`, new on the base branch, compares the id, but drops the answer, and the lock goes along there too.

## R2 - Leaving the page altogether

The id of the state does not change when the page is left, so comparing it finds nothing. A done delete then takes the person away from whatever page they went to. This is the same fault in the same lines: the page acts without asking whether it still shows the activation. It holds for `deleteListed()` too. Angular's `DestroyRef.destroyed` tells it.

Before it is left, the page is still there while the next one is loaded. A done delete that is answered then cancels the way the person has chosen. `Router.currentNavigation()` tells it.

It also matters for the report's own steps: going forward twice, one step at a time, passes the list, so the page of "two" is a new one.

## R3 - What is read when

| The person | Reads |
|---|---|
| goes on to "two" | the reads of "two" start |
| is back on "one" after the answer | the reads of "one" start anew, so they show what the change left |
| is back on "one" before the answer | the reads start, and again after an answer that may have changed something |

In the last case the reads after the answer are dropped if the first ones are still under way. The detour makes this likely: without it, the activation was read before the change could be sent. `claude/mission-reread-after-change` repairs it for every read. Until then the page may show the old revision, and Charter refuses a change that names it.

## R4 - The same shape elsewhere

| Where | Finding |
|---|---|
| `NewActivationPage.create()` | has it: a created activation takes the person away from the page they went to. Shown with a component test. Reported as #59 and repaired here |
| `RegistrationState` | has not: its stream ends with the page, the page has no id in its address and never leaves by itself |
| `pagedList` | has not: it counts its reads and drops the answers of older ones |
| `charterResource` | has not: Angular drops the answer to earlier parameters |

## R5 - Open branches in the same files

`claude/mission-unlisted-roots` changes the line after `this.outcome.set(outcome)` in `perform()`. No open branch sets `busy` or adds another write.

## Review of the specification and the plan

A fresh reviewer tried to break the design with tests of their own.

| Finding | Severity | Outcome |
|---|---|---|
| A done delete takes the person back while the page they asked for is still loading | must fix | folded: the page asks the router; story 1.4, with a test |
| The usual way through the list closes the page, so there the answer and the lock are lost, and the spec promised more | should fix | the words are limited to a page that goes on; the orchestrator decided to leave the rest to #61 (C-003) |
| Back before the answer, the second read may not start | should fix | said in the spec, R3 and the plan |
| Some words ask on return for what the page has just done | should fix | kept; said in the plan |
| Two notices with the same words are not said by a screen reader | nit | said in the plan |
| No test for a done change that is no delete, for the other order of two answers, and for an activation that is gone | nit | tests added |
| The words "after a write the page reads again" need the condition | nit | in the document |
| An answer was kept for a page that is gone | nit | corrected |
| `busy` holds a label that nobody reads | nit | left: lines that open branches touch depend on it |

A second reviewer looked at the tests and the documents. They tried about 40 breaks of the repair and found no fault in it.

| Finding | Severity | Outcome |
|---|---|---|
| No test notices when the lock is not released for an activation that is not shown, or is lost when another one is asked about | must fix | tests added |
| No test has two kept answers at once | should fix | test added |
| The check for one request never tried a second | should fix | it does now |
| No test notices when the activation is read again after a refusal | should fix | test added |
| Story 5 called itself a guard, FR-007 a fix | should fix | reworded |
| The scope was set by the orchestrator, and the operator decides scope | should fix | it is written down who decided, and the report to the orchestrator names it |
| The event log holds the address of the tool's git identity | should fix | left: the tool writes it, and every mission has the same |
| A test of an unread activation was red for a neighbouring reason | nit | split in two |
| Accessibility was not mentioned | nit | NFR-005 |

The reviewer of the work package judged it fit to approve and found:

| Finding | Severity | Outcome |
|---|---|---|
| When the page the person asked for never comes, a done create is told nowhere, and they might create it twice | should fix | folded, with a test that fails without it |
| The document still said that every write is read again | should fix | corrected |
| The number of tests for each commit was that of the folded history | should fix | the table says so |
| A short line in the document | nit | corrected |

What the landing pass found is in [landing-review.md](landing-review.md).

To merge with `claude/unlisted-roots` without a conflict, one import stands on a line of its own in `activation.state.ts`.
