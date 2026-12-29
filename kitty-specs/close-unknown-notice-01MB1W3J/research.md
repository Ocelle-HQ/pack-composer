# Research

## The fault, reproduced

On the page of an activation, in a test: a change that is not answered, then "Read again". The new state is shown, the notice is there, and it has no button ([red-proof.md](red-proof.md)).

## Cause

`organisms/write-outcome.ts` draws three outcomes. `changed` and `refused` have "Dismiss"; the case `unavailable` has no button. The page would close the notice: `(dismiss)="closeNotice()"` is bound for all three.

## Who uses the component

Only the page of an activation. It shows there how each of the changes ended, also how a delete at the revision of Charter's list ended, and also an answer that came while another activation was shown. So one change repairs all of these.

On `claude/late-answers` the component and its use are the same but for the name of the function that closes. On `claude/8-parent-packs` too.

## Other outcomes that cannot be closed

Read in the code; reported to the orchestrator, not repaired here.

| Where | What is shown | How it goes today |
|---|---|---|
| New activation (`pages/new-activation.page.ts`), the same on `claude/late-answers` and `claude/8-parent-packs` | "Charter could not be reached; it is not known whether the activation was created", and a refusal | with the answer to the next creation, or when the page is left |
| Register (`organisms/registration-status.ts`): the registration in hand | every end: done, refused, stale, not known | with the next registration, or when the page is left |
| Register on `claude/8-parent-packs`: the registration in hand | the same | the same; only its list of packs has a button that closes it |

In both places all outcomes are alike: none can be closed. That differs from this fault, where one of three could not.
