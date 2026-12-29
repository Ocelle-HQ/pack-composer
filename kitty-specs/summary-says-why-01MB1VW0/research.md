# Research: An activation says why its facts are missing

## Reproduced

On the base, `b71230f`, in jsdom and in Chromium with made-up answers:

| Case | Top of the page |
|---|---|
| the facts are refused or unavailable on opening | the name and the two buttons, nothing else |
| the same after "Read again" | revision, fingerprint and counts are gone, nothing in their place |
| a state is chosen in the State filter, then the same | the filter shows "every state", the list still asks for the chosen one |

`state.summary.view()` is read in two places, both only through `.data`: `activation.page.ts` for the revision and the fingerprint, `summaryEntries` in `activation.state.ts` for the counts and the State filter. No other Charter-backed part of this page stands outside a frame. (The kinds of the Kind filter do; `claude/filter-choices` repairs that.)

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

The change as planned, in a copy of the tree: 170 tests of the base and 11 new ones pass. In Chromium at 1280 and 390 pixels, light and dark: with the facts there, the header is as high as before (70 and 174 pixels) and the tabs stand where they stood (277 and 381). While the facts are read for the first time the header is 56 pixels high, before it was 32, so it grows less when they come. axe reports what it reported before.
