# Red proof

Messages are shortened with "…".

## WP01, reads

The tests were written before the fix came into the branch and run on the code without it: 7 fail and 4 pass. The 4 are guards; for a guard, "red on" names the break of the fixed code that makes it fail.

| Test | Red on | Message seen |
|---|---|---|
| Reads again after a request during a re-read, never shows the older answer | unfixed | expected [ 'loading -', 'ready first', …(2) ] to deeply equal [ …(1) ] |
| The same during the first load | unfixed | expected { Object (status, data, ...) } to deeply equal { status: 'loading' } |
| Counts a request between the older answer and its display | unfixed | asked 0 steps after the answer: expected … to have a length of 2 but got 1 |
| Reads again when the older read failed or was refused | unfixed | expected { status: 'unavailable', …(2) } to deeply equal { status: 'loading' } |
| Once more, one at a time, however often it is asked | unfixed | expected … to have a length of 3 but got 2 |
| Activation page: the next change names the newest revision | unfixed | expected '"revision-1"' to be '"revision-2"' |
| The offering is read again after a registration, although it was being read | unfixed | expected 2 to be 3 |
| guard: another choice at once and from the start | breaks 2, 3, 4, 7 | expected [ 'a', 'a' ] to deeply equal [ 'a', 'a', 'b' ] |
| guard: the waiting read is not sent once the page is left | breaks 2, 4 | expected … to have a length of 1 but got 2 |
| guard: nothing is sent while nothing is chosen | none found; it states a rule the change has to keep | |
| guard: an answer nobody looked at is kept | breaks 1, 6, 8, 9 | expected { status: 'loading' } to match object … |

Each part of the fix was broken alone:

| | Break | Tests that fail |
|---|---|---|
| 1 | the count is not part of the request | 9 |
| 2 | the next read does not wait | 3 |
| 3 | it waits for a read of other params too | 1 |
| 4 | a read that was overtaken is sent | 3 |
| 5 | a rejected older read is not caught | 1 |
| 6 | the previous answer is not kept | 3 |
| 7 | it is kept for other params | 1 |
| 8 | it is not marked as refreshing | 4 |
| 9 | `reload()` does not take in the present answer first | 1 |

With the fix: 88 web UI tests (77 before), 20 host tests and the production build pass, without a budget warning. 800 random orders of answers, requests, changed params and failures, run once and not kept, found nothing.
