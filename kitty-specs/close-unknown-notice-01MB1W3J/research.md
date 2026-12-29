# Research

## The fault, reproduced

On the page of an activation, in a test: a change that is not answered, then "Read again". The new state is shown, the notice is there, and it has no button ([red-proof.md](red-proof.md)).

## Cause

`organisms/write-outcome.ts` draws three outcomes. `changed` and `refused` have "Dismiss"; the case `unavailable` has no button. The page would close the notice: `(dismiss)="closeNotice()"` is bound for all three.

## Who uses the component

Only the page of an activation. It shows there how each of the changes ended, also how a delete at the revision of Charter's list ended, and also an answer that came while another activation was shown. So one change repairs all of these.

On `claude/late-answers` and `claude/8-parent-packs` the page binds `dismiss` for all three outcomes too, and the case `unavailable` is the same. There closing hands the focus to nothing, for every notice; the base of this mission (issue 65 and 66) brought that.

## Other outcomes that cannot be closed

Read in the code; reported to the orchestrator, not repaired here.

| Where | What is shown | How it goes today |
|---|---|---|
| New activation (`pages/new-activation.page.ts`), the same on `claude/late-answers` and `claude/8-parent-packs` | "Charter could not be reached; it is not known whether the activation was created", and a refusal | with the answer to the next creation, or when the page is left |
| Register (`organisms/registration-status.ts`): the registration in hand | every end: done, refused, stale, not known | with the next registration, or when the page is left |
| Register on `claude/8-parent-packs`: the registration in hand | the same | the same; only its list of packs has a button that closes it |

In both places all outcomes are alike: none can be closed. That differs from this fault, where one of three could not.

## Review of the spec, the plan and the task

A fresh reviewer tried the plan in a copy: the three tests fail without the button and pass with it. The cause and the change hold.

| Finding | Outcome |
|---|---|
| The reason for the place outside the alert promised too much: the live region of the page is around it | corrected |
| "Dismiss" could also read again, or stand inside the alert, and no test would fail | one expectation for each |
| Closing while Charter is still away was in no test. It loses nothing: the page goes on reading, and offers no change from an old state | a test |
| What this page said about the two branches was not exact | corrected |
| The open branches had no names | the landing check names them |
