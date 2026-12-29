# Red proof

The new and changed tests were run on the code before the fix. For that, `startsOver` (always false) and `startedOver` (never called) were added there without effect, as the tests do not compile without them. Messages are shortened with "…". "2 pages" means the pages of a pack and of an activation.

20 fail and 208 pass, of the 228 tests there were then.

| Test | Message seen |
|---|---|
| The page says so beside Charter's refusal, and has one button that reads the list again (2 pages) | expected undefined to be 'Charter does not continue this list f…' |
| It brings the list anew with the next rows, and goes on from there (2 pages) | expected [ 'R1_1', 'R1_2' ] to deeply equal [ 'R2_1', 'R2_2', 'R2_3', 'R2_4' ] |
| It keeps rows, refusal, button and focus until the list is in (2 pages) | expected [ 'Load more' ] to deeply equal [ 'Read the list again' ] |
| It says it again when Charter refuses again, and asks for nothing without a press (2 pages) | expected [ 'R1_1', 'R1_2' ] to deeply equal [ 'R2_1', 'R2_2' ] |
| Around the list of an activation: read again once the new rows are in, and not before | expected … to contain 'revision-2' |
| Around it: stays while Charter cannot be reached, and is read again when the list can | expected [ 'R1_1', 'R1_2' ] to deeply equal [ 'R2_1', … ] |
| A refused part of a list read again: reason and focus stay, on the button with its new name | Read the list again: expected undefined to be defined |
| The list says so, keeps the rows, and asks for nothing by itself | expected false to be true |
| It reads the rows shown and one page more from the start | the request with the old cursor instead of the one from the start |
| It does the same after the first page alone, and page by page | expected [ 'old1', 'old2', 'new1', 'new2' ] to deeply equal [ 'old1', 'old2' ]: **rows from before and after are mixed** |
| It counts one page more in the size Charter chose | expected { … cursor: 'new-1' … } to deeply equal … |
| It shows what came when it is refused again meanwhile, and does not ask for more and more | reads that wait for an answer: expected 0 to be greater than 0 |
| It tells its owner: once the rows are in; of a part; after the next try (3 tests) | expected "vi.fn()" to be called 1 times, but got 0 times; expected 0 to be greater than 0; expected 'ready' to be 'unavailable' |
| A list that was started over half-way and is refused again later starts over again (the last step of an older test) | expected 'newer-2' to be undefined |

The mixed rows appear where the test lets Charter answer the old cursor with rows, which Charter itself does not do.

The landing pass then found that a new start which had failed was remembered too long. On the code before that repair, 3 tests fail and 228 pass:

| Test | Message seen |
|---|---|
| The list tells its owner nothing of another choice, or of a list read again as a whole, when the new start has failed, or is still under way (2 tests) | expected "vi.fn()" to not be called at all, but actually been called 1 times |
| The rest of the page is left alone by another choice, and read once by "Read again", when the new start has failed | expected 2 to be 1 |

Guards, which pass before the fix: after another refusal there is no such sentence and the button says "Load more" (2 pages); another choice forgets it; after 400 with a code, 401, 404, 500 and unavailable the same page is asked for again (5 tests), also half-way (5 tests). Four of the last five failed, too, while the branch below started over half-way after every refusal; it has the narrower rule now.

## Breaks

Each part of the fix was broken alone, and the 100 tests of the list, its later pages and the pages that show it were run.

| Break | Tests that fail |
|---|---|
| any 400 counts as a refused place | 3 |
| any refusal without a code counts | 4 |
| every refusal counts | 18 |
| the list does not start over | 18 |
| not one page more | 12 |
| one page more at every press | 10 |
| the number of requests does not grow with it | 5 |
| the size is that of the last answer | 1 |
| reason and button go while the list is read | 8 |
| the owner is told at the press | 5 |
| the owner is told although nothing came | 2 |
| the owner is not told of a part | 1 |
| the owner is told at every reading | 1 |
| the owner is never told | 2 |
| the page says it while the list is read | 2 |
| the page says it after every refusal | 2 |
| the page does not say it | 4 |
| the button keeps its name | 7 |
| no possible reason on an activation | 2 |
| that reason on a pack, too | 2 |

And with the repair of the landing pass, of 103 tests:

| Break | Tests that fail |
|---|---|
| another choice keeps the memory of a new start | 3 |
| reading everything again keeps it | 3 |
| asking once more forgets it | 2 |

One more break, in a line that learnt the page size from later pages, failed no test. The line did nothing that the first page had not done, and was removed.

## With the fix

231 web UI tests and 20 host tests pass; the production build has no budget warning.

In Chromium, light and dark, with a stand-in for Charter that refuses a cursor once the activation has changed:

- 60 rows, a change, one press: the rows stay, the sentence and Charter's refusal stand below, the focus is on "Read the list again". Next press: one request for 90 rows, all of the new state, the focus on row 61, the new revision in the header. "Load more" then goes on.
- A Charter that refuses every cursor: each press is one attempt, and nothing is sent without a press.
- Charter down at that press: "Charter is unavailable" with "Try again", which brings the 120 rows then asked for.
- On a pack: the same, without a word of a change.
- axe finds nothing new on the rows, the sentence and the button. With a refusal it names the heading of Charter's problem (`heading-order`), which this change does not touch.
- No uncaught error in the page.
