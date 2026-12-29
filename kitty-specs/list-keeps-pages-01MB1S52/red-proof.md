# Red proof

The change has two commits. The first (T001) only lets the list of an activation name a page size. The tests of the second (T002 and T003) were run on the code of the first, so that they fail for their own reason and not because they do not compile.

## The tests on the code without the fix

21 of 194 fail, 173 pass.

| Tests | Failures | Messages seen |
|---|---|---|
| `pages/changed-row-stays.spec.ts` | 9 | expected 50 to be 100; expected 50 to be 250; expected 50 to be 200; Exclude directive D_81: expected undefined to be defined; expected undefined to be &lt;tr&gt; |
| `state/paged-list-keeps-rows.spec.ts` | 10 | the arrays of rows or requests are not equal; expected undefined to be 4, or 2; reads that wait for an answer: expected 0 to be greater than 0 |
| `pages/later-page.spec.ts`, "keeps the focus below the list when that is read anew meanwhile", for both pages | 2 | waiting.shift is not a function: the second request is never made |

The last one is a test of the parent change. It answered one request after "Read again"; the list now makes two. Two answers and one assertion were added to it, and none was taken away.

Guards, which pass without the fix too:

- a list that has become shorter is shown whole
- a "Load more" pressed before is dropped, and none is asked for meanwhile
- another filter starts with one page

`data-access/page-size.spec.ts` (2 tests) belongs to T001. See its breaks below.

## Breaks

Each part of the fix was broken alone, and the 66 tests of the list and its pages were run.

| Break | Tests that fail |
|---|---|
| the pages asked for are not kept | 3 |
| the length is that of the last answer | 5 |
| "Load more" does not add to the length | 21 |
| "Load more" does not count its page | 21 |
| no upper limit of the size | 7 |
| a first page names a size | 1 |
| one request only | 12 |
| no limit of the number of requests | 1 |
| each part is shown at once | 2 |
| a later failure takes all rows away | 5 |
| a refused part is asked for again with its old cursor | 3 |
| an ordinary refusal of a later page starts anew | 3 |
| the reason goes when the rest is asked for | 2 |
| the rows of the rest do not count as new | 2 |
| fewer rows count as new | 1 |
| the reason stays after success | 3 |
| another choice keeps the count of rows | 1 |
| an unavailable part starts anew | 2 |
| a re-read that was overtaken goes on | 2 |
| another choice keeps the length | 2 |
| "Load more" is offered meanwhile | 2 |
| a shorter list is never empty | 3 |
| the end of the list is not seen | 2 |

For T001: the size left out of the request fails 1 of its 2 tests, a size always named fails the other.

## With the fix

194 web UI tests (170 before) and 20 host tests pass. The production build has no warning.
