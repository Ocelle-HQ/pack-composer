# Red proof

Messages are shortened with "…".

## WP01, reads

The tests were written before the fix came into the branch and run on the code without it: 7 fail and 5 pass. The 5 are guards; for a guard, "red on" names the break of the fixed code that makes it fail.

| Test | Red on | Message seen |
|---|---|---|
| Reads again after a request during a re-read, never shows the older answer | unfixed | expected [ 'loading -', 'ready first', …(2) ] to deeply equal [ …(1) ] |
| The same during the first load | unfixed | expected { Object (status, data, ...) } to deeply equal { status: 'loading' } |
| Counts a request between the older answer and its display | unfixed | asked 0 steps after the answer: expected … to have a length of 2 but got 1 |
| Reads again when the older read failed or was refused | unfixed | expected { status: 'unavailable', …(2) } to deeply equal { status: 'loading' } |
| Once more, one at a time, however often it is asked | unfixed | expected … to have a length of 3 but got 2 |
| Activation page: the change is on the page, and the next one names its revision | unfixed | expected 'agent_profilegeneric-agent…' to contain 'Unselect' |
| The offering is read again after a registration, although it was being read | unfixed | expected 2 to be 3 |
| guard: another choice at once and from the start | breaks 1, 2, 3, 4, 7 | expected [ 'a', 'a' ] to deeply equal [ 'a', 'a', 'b' ] |
| guard: the waiting read is not sent once the page is left | breaks 2, 4 | expected … to have a length of 1 but got 2 |
| guard: the waiting read is not sent once nothing is chosen any more | breaks 2, 4, 7, 10, 11 | expected … to have a length of 1 but got 2 |
| guard: nothing is sent while nothing is chosen | break 10 | expected { status: 'unavailable', …(2) } to deeply equal { status: 'loading' } |
| guard: an answer nobody looked at is kept | breaks 1, 6, 8, 9 | expected { status: 'loading' } to match object … |

Each part of the fix was broken alone:

| | Break | Tests that fail |
|---|---|---|
| 1 | the count is not part of the request | 9 |
| 2 | the next read does not wait | 4 |
| 3 | it waits for a read of other params too | 1 |
| 4 | the read that waited is sent whatever happened meanwhile | 4 |
| 5 | a rejected older read is not caught | 1 |
| 6 | the previous answer is not kept | 3 |
| 7 | it is kept for other params | 2 |
| 8 | it is not marked as refreshing | 4 |
| 9 | `reload()` does not take in the present answer first | 1 |
| 10 | the request is made also when nothing is chosen | 2 |
| 11 | the read that waited does not look whether its choice still stands | 1 |

With the fix: 89 web UI tests (77 before), 20 host tests and the production build pass, without a budget warning. 800 random orders of answers, requests, changed params and failures, run once and not kept, found nothing.

## WP02, the note

Run with the frame of before and with a note that is its own `role="status"`, which is how the frame showed it: 4 fail and 2 pass.

| Test | Red on | Message seen |
|---|---|---|
| The note beside an empty, a refused and an unavailable section (3 tests) | unfixed | expected +0 to be 1 |
| Several notes at the same moment are said once, a later one again, and the words do not stay | each note its own status | expected [ Array(1) ] to deeply equal [ 'Asking again' ] |
| guard: the note beside a ready section | break 6 | expected +0 to be 1 |
| guard: sections read at the same moment are said once (added after the review) | break 7 | expected [ 'Reading Charter again…', …(3) ] to deeply equal [ 'Reading Charter again…' ] |
| guard: the focus stays on "Try again" when the answer is an error again | break 5 | expected `<body>` to be `<button …>` |

| | Break | Tests that fail |
|---|---|---|
| 1 | each note is its own `role="status"` | 1 |
| 2 | the words stay with the announcer | 1 |
| 3 | the note is not said | 1 |
| 4 | only content is marked | 3 |
| 5 | while it is refreshing, the "unavailable" case shows another error state with other words | 2 |
| 6 | a ready section is not marked | 1 |
| 7 | the frame shows a `role="status"` of its own instead of the shared note | 1 |

With the fix: 96 web UI tests, 20 host tests and the production build pass (674 kB at the start, no budget warning).

## WP03, the presets

| Test | Red on | Message seen |
|---|---|---|
| The presets stay while they are read, once, when the activation holds the same packs | unfixed, break 1 | expected { status: 'loading' } to match object { status: 'ready', …(2) } |
| guard: they are read from the start when it holds others | break 2 | expected { status: 'ready', …(3) } to deeply equal { status: 'loading' } |
| guard: they follow the order of its packs (added after the review) | break 3 | expected [ 'foundation', 'python' ] to deeply equal [ 'python', 'foundation' ] |

| | Break | Tests that fail |
|---|---|---|
| 1 | the packs never count as the same | 1 |
| 2 | as many packs count as the same packs | 1 |
| 3 | the same packs in another order count as the same | 1 |

With the fix: 99 web UI tests, 20 host tests and the production build pass (674 kB at the start, no budget warning).

## WP04, refused sections

| Test | Red on | Message seen |
|---|---|---|
| A refused section offers "Read it again"; the reason, the button and the focus stay while it is read, and nothing is asked before | unfixed, breaks 1, 2, 3 | expected undefined to be 'Read it again' |
| A refused pack is on its page once Charter allows it and the person asks again | unfixed, break 2 | expected undefined to be defined |

| | Break | Tests that fail |
|---|---|---|
| 1 | the button goes away while it is read | 2 |
| 2 | the button does nothing | 2 |
| 3 | the reason goes away while it is read | 2 |

In breaks 1 and 3, one of the two is the test of WP02 for the note beside a refused section.

With the fix: 101 web UI tests, 20 host tests and the production build pass (674 kB at the start, no budget warning).

## WP05, the presets without packs

| Test | Red on | Message seen |
|---|---|---|
| When the packs were refused, the Presets tab says why, and "Read it again" there reads the packs, then their presets | unfixed, break 3; break 1 with "expected 1 to be 2" | expected ' A preset adds its members to what th…' to contain '403 scope_missing'; since the landing pass the test looks for "Charter refused to list this activation's packs: Forbidden" |
| The same for packs that were unavailable, with "Try again" | unfixed, break 2; break 1 with "expected 1 to be 2" | expected ' A preset adds its members to what th…' to contain 'Charter is unavailable.' |
| The tab says it also after the presets were shown, and "Read again" for the page brings them back with one read of each (added after the review) | unfixed, break 2 | the same |

| | Break | Tests that fail |
|---|---|---|
| 1 | the button reads only the presets | 2 |
| 2 | only a refusal of the packs is shown | 2 |
| 3 | only packs that are unavailable are shown | 1 |
| 4 | the presets always read the packs instead of themselves | 1, of WP03 |

With the fix: 104 web UI tests, 20 host tests and the production build pass (674 kB at the start, no budget warning).

## Landing pass

| Test | Red on | Message seen |
|---|---|---|
| A section is only loading when a choice left before its answer is made again | the code of WP01 | expected { status: 'loading', refreshing: true } to deeply equal { status: 'loading' } |

With it: 105 web UI tests.

No test covers the style that hides the announcer's element: the tests load no styles. In the browser the element is 1 x 1 pixel and clipped ([landing-review.md](landing-review.md)).
