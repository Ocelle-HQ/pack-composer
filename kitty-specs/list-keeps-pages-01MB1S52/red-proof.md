# Red proof

The change has two commits. The first (T001) only lets the list of an activation name a page size. The tests of the second (T002 and T003) were run on the code of the first, so that they fail for their own reason and not because they do not compile.

## The tests on the code without the fix

25 of 198 fail, 173 pass.

| Tests | Failures | Messages seen |
|---|---|---|
| `pages/changed-row-stays.spec.ts` | 9 | expected 50 to be 100; expected 50 to be 250; expected 50 to be 200; Exclude directive D_81: expected undefined to be defined; expected undefined to be `<tr>` |
| `state/paged-list-keeps-rows.spec.ts` | 14 | the arrays of rows or requests are not equal; expected undefined to be 4, or 2; reads that wait for an answer: expected 0 to be greater than 0 |
| `pages/later-page.spec.ts`, "keeps the focus below the list when that is read anew meanwhile", for both pages | 2 | waiting.shift is not a function: the second request is never made |

The last one is a test of the parent change. It answered one request after "Read again"; the list now makes two. Two answers and one assertion were added to it, and none was taken away.

Guards, which pass without the fix too:

- a list that has become shorter is shown whole
- a "Load more" pressed before is dropped, and none is asked for meanwhile
- another filter starts with one page

`data-access/page-size.spec.ts` (2 tests) belongs to T001. See its breaks below.

## Breaks

Each part of the fix was broken alone, and the 70 tests of the list and its pages were run.

| Break | Tests that fail |
|---|---|
| the pages asked for are not kept | 1 |
| the length is that of the last answer | 6 |
| "Load more" does not add to the length | 25 |
| "Load more" does not count its page | 17 |
| no upper limit of the size | 8 |
| a first page names a size | 1 |
| one request only | 17 |
| no limit of the number of requests | 2 |
| each part is shown at once | 2 |
| a later failure takes all rows away | 8 |
| a part is asked for again with a cursor that was refused | 3 |
| an ordinary refusal of a later page starts anew | 4 |
| the reason goes when the rest is asked for | 2 |
| the rows of the rest do not count as new | 2 |
| fewer rows count as new | 1 |
| the reason stays after success | 3 |
| another choice keeps the count of rows | 2 |
| another choice keeps the count of pages | 1 |
| an unavailable part starts anew | 5 |
| any refusal of a part starts anew | 3 |
| a `400` with a code starts anew | 1 |
| that the list was read in part is not forgotten | 1 |
| a re-read that was overtaken goes on | 2 |
| another choice keeps both | 3 |
| "Load more" is offered meanwhile | 2 |
| a shorter list is never empty | 3 |
| the end of the list is not seen | 2 |

For T001: the size left out of the request fails 1 of its 2 tests, a size always named fails the other.

## After the reviews

The three tests "reads on from there after any other refusal" were run on the code before that correction: all 3 fail, because the first page was asked for instead of the cursor "new-1".

The breaks were run again then. One was not noticed: that the pages asked for are not kept. The test "brings as many rows back once a list that failed can be read" now has 300 rows instead of 4, and notices it. The landing review found one more, that another choice keeps the count of pages; "counts the pages of each choice for itself" came then.

## With the fix

198 web UI tests (170 before) and 20 host tests pass. The production build has no warning.
