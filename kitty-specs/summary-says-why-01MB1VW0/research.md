# Research: An activation says why its facts are missing

## Reproduced

On the base, `b71230f`, in jsdom and in Chromium with made-up answers:

| Case | Top of the page |
|---|---|
| the facts are refused or unavailable on opening | the name and the two buttons, nothing else |
| the same after "Read again" | revision, fingerprint and counts are gone, nothing in their place |
| a state is chosen in the State filter, then the same | the filter shows "every state", the list still asks for the chosen one |

`state.summary.view()` is read in two places, both only through `.data`: `activation.page.ts` for the revision and the fingerprint, `summaryEntries` in `activation.state.ts` for the counts and the State filter. The kinds of the Kind filter stand outside a frame as well; `claude/filter-choices` repairs that. "The packs it builds on" goes when the activation cannot be read, and the Document section says why.

## Same request

`GET /activations/{id}/artifacts` without a filter is sent twice on opening: for the facts, and as the first page of the list. A person sees "the facts are missing, the list is there" when one of the two fails, or after "Read again" with a filter chosen.

## What open branches hold

| Branch | In the same header |
|---|---|
| `claude/filter-choices` (68) | the State filter takes `stateChoices()`, which keeps the chosen state when the counts are missing |
| `claude/late-answers` (83), `claude/mission-focus-while-changing` | below the header a section "Charter refused to read this activation", for `500` and `422`; it gives what the list says, not the reason, which stays in the Document section. "Delete" changes |
| `claude/enlarged-text` (77) | classes of the header and of the list of facts |
| `claude/5-graph-view` (39) | a link "Relations" beside "Read again" |
| `claude/mission-filter-same-revision` (82) | plans to compare the facts with the list; without facts it compares nothing. Reads `summary`, which stays |

## Prototype

The change as planned, in a copy of the tree: 170 tests of the base and 21 new ones pass. In Chromium at 1280 and 390 pixels, light and dark: with the facts there, the header is as high as before (70 and 174 pixels) and the tabs stand where they stood (277 and 381). While the facts are read for the first time the header is 56 pixels high, before it was 32, so it grows less when they come. axe reports what it reported before.

## Review of the spec and the plan

Two fresh reviewers, one for behaviour and accessibility, one for architecture and the open branches. Both: the right shape, changes needed first.

| Finding | Outcome |
|---|---|
| Everything failed, "Read again", the activation recovers before the facts: the big reason appears at the top and goes again | the top waits for both answers; a test |
| Everything fails, the activation is answered last: the same | the same; a test |
| When the button goes because the Document section gives the reason, the focus is on an empty box | the words that point there stand in the box; a test |
| "Charter refused to read them" says nothing when read out alone | it names the facts |
| No test shows what counts as the same reason | two tests |
| "Nothing else stands outside a frame" is not true | corrected |
| "Exactly once on the screen" promises more than this change holds, for example when the kinds fail too | the criterion speaks of the top |
| A sentence about the State filter is not needed | removed |
| The State filter shows "every state" while the list is filtered | older; `claude/filter-choices` repairs it |
| When only the unfiltered read fails on opening, the reason stands at the top and in the Effective section | kept: two parts, two buttons, and the other sections do not say it |

Not proved by them or here: that a running Charter refuses both reads with the same words. When the words differ, both are shown.

## Review of the task

A fresh reviewer, who changed the prototype line by line and looked which changes no test noticed. Changes needed, all small and all made.

| Finding | Outcome |
|---|---|
| The facts came, the activation was never answered yet, "Read again" and the facts fail: they turn into "Loading" | they stay until both are answered; a test |
| The heading "could not be read" could stand there while it loads, and no test would fail | tested |
| That the counts stay as long as the revision is not tested | tested |
| "Reading Charter again…" at the top when only the Document section is read again | only when the facts are; a test |
| Read by nobody in between, the view could keep the facts of another activation. The page always reads it | it knows whose facts it has; a test |
| Not tested: who could not answer, the reason of the host, what the refusal names | tested |
| The words that point to the Document section stand a moment too long after an outage | accepted at first; repaired after the landing pass |

Then 15 changes were made, one at a time, to the prototype, which became the finished code. Each is noticed by a test.
