# Red proof

The tests were run on the code just before the commit that they came with. Messages are shortened with "…".

## The fingerprint (T001)

1 fails and 1 passes, on the adapter without the change.

| Test | Message seen |
|---|---|
| It is handed on with the answer | expected { kind: 'ok', …(4) } to match object { Object (kind, fingerprint) }; fingerprint: undefined |

Guard: it is absent when Charter sent none.

## The list (T002)

`pack-replaced.spec.ts` on the code of T001: 15 fail and 14 pass.

"Mixed" is: expected [ 'one-1', 'one-2', 'two-3', 'two-4' ] to deeply equal [ 'one-1', 'one-2' ].
"Added" is: expected [ 'one-1', 'one-2', 'one-3', 'one-4' ] to deeply equal [ 'one-1', 'one-2' ].

| Test | Message seen |
|---|---|
| The pack was replaced: no row, the reason, one button | mixed |
| That button reads the list, then what stands around it, and it goes on to the end | mixed |
| What stands around it stays while Charter cannot be reached | mixed |
| Replaced again before the press, and after it | mixed |
| Replaced between two parts of a list that is read again | mixed |
| Replaced after the first page and before the facts | mixed |
| Replaced after the facts and before the first page, then again; with and without fingerprints (2 tests) | expected [ 'two-1', 'two-2', 'two-3', …(3) ] to deeply equal [ 'two-1', 'two-2', 'two-3', 'two-4' ] |
| No fingerprint from both reads, the page, the pack (3 tests) | mixed |
| The question is not answered, refused, refused without a code (3 tests) | added |
| No row until the revision is known, and another kind chosen meanwhile | added |

All tests fail at their first assertion about the rows. What they assert after that is proved by the breaks below.

The first version of three guards failed here, because they waited for a request that this code does not make. They now look only at what the page shows and at the most requests it may make, and pass. The test of a list read again in parts first failed because one part more was awaited; it now fails on the mixed rows.

Guards, which pass here:

1. nothing changed: no more requests than the pages
2. another pack changed, once and again
3. another pack changed between the facts and the first page
4. another pack changed between a page and the question
5. the facts still under way: waited for, not asked for twice
6. another pack opened on the same page
7. the pack replaced and put back
8. a fingerprint missing from both reads, the page, the pack (3 tests)
9. the revision could not be found out, and nothing changed
10. a page that another choice has overtaken is not asked about
11. a list of one page is not asked about
12. another kind chosen while the sentence stands

## Breaks

Each was made alone in the fixed code, and the 29 tests of `pack-replaced.spec.ts` were run. The numbers are those of the guards that fail; "red" counts the failing tests of the first table.

| Break | Guards | Red | A message seen |
|---|---|---|---|
| The pack is asked for although the fingerprint is the same | 1, 2, 9 | 1 | expected [ …(2) ] to deeply equal [ 'foundation/artifacts?pageCursor=2' ] |
| A missing fingerprint counts as the same | | 3 | mixed |
| The fingerprint alone decides | 2, 3, 4, 5, 6, 7, 8 | 5 | expected [ 'one-1', 'one-2' ] to deeply equal [ 'one-1', 'one-2', 'one-3', 'one-4' ] |
| The fingerprint to compare with does not move on | 2 | 0 | expected [ …(2) ] to deeply equal [ 'foundation/artifacts?pageCursor=4' ] |
| A page without a fingerprint is held back | 8 (both, page) | 1 | expected [ 'one-1', 'one-2' ] to deeply equal [ …, 'one-3', 'one-4' ] |
| The page and the question must have one fingerprint | 4, 8 (page, pack) | 0 | the same |
| An unknown revision stops the list although nothing changed | 9 | 0 | the same |
| An unknown revision lets a page in | | 1 | mixed |
| The facts are not used for the first page | 1, 5, 10 | 0 | expected [ 'foundation', 'foundation' ] to have a length of 1 but got 2 |
| The facts of any pack are used | 6 | 0 | expected [ 'other-1', 'other-2' ] to deeply equal [ 'other-1', 'other-2', …(2) ] |
| The facts are used whatever their fingerprint | | 3 | mixed |
| The facts are used when both have no fingerprint | | 1 | expected [ 'two-1', 'two-2' ] to deeply equal [ …, 'two-3', 'two-4' ] |
| The revision of the first page is not asked for again | 3, 8 | 2 | expected [ 'one-1', 'one-2' ] to deeply equal [ …, 'one-3', 'one-4' ] |
| It is asked for only when a later page needs it | 3 | 4 | the same, and mixed |
| That answer counts whatever its fingerprint | | 1 | mixed |
| One missing fingerprint makes it unknown | 8 (page, pack) | 0 | expected [ 'one-1', 'one-2' ] to deeply equal [ …, 'one-3', 'one-4' ] |
| No answer to the question lets the page in | | 3 | added |
| No answer to the question counts as a change | | 3 | expected 'The pack may have changed meanwhile, …' to contain 'Stale input' |
| The facts, the presets, the document are not read again (3 breaks) | | 2 each | expected [ 'revision-one', 'preset-two', …(1) ] to deeply equal [ 'revision-two', …(2) ] |
| A refused question is taken for a refused place | | 1 | expected 'Charter does not continue this list f…' not to contain 'Charter does not continue' |
| A list of one page is asked about | 11 | 0 | expected [ 'foundation', 'foundation' ] to have a length of 1 but got 2 |
| The check of the first reading stays | 6, 11, 12 | 3 | expected [ 'two-1', 'two-2' ] to deeply equal [ …, 'two-3', 'two-4' ] |
| The parts of a list read again are not checked | | 1 | mixed |
| A page that was overtaken is asked about | 10 | 0 | expected [ …(3) ] to deeply equal [ …(2) ] |
| A page that was overtaken is added | 10 | 1 | added |
| The word stays when another list begins | 12, 10 | 3 | expected [ 'Read the list again' ] to deeply equal [ 'Load more' ] |
| The list goes on instead of starting over | | 11 | expected undefined to be 'The pack may have changed meanwhile, …' |
| The page shows no button for it | | 11 | expected [] to deeply equal [ 'Read the list again' ] |
| The page gives Charter's refusal as the reason | | 11 | expected 'Charter does not continue this list f…' to be 'The pack may have changed meanwhile, …' |
| The word stays while the list is read | | 1 | expected 'The pack may have changed meanwhile, …' not to contain … |

The word is taken away in two places, when a list begins and when its first page is in. With one of them broken, no test fails, because the other still does it. The row above breaks both.

## After the review of WP01

Five tests were added when the review was folded and the newer parent was merged. They guard what held already; each break was made alone in the merged code.

| Break | Test that fails |
|---|---|
| An unknown revision does not stop at once | stops with no more requests when the revision of its first page could not be found out |
| The answer to the question about a later page is not remembered | is not asked about again for another kind while nothing has changed since |
| The answer to the question about the first page is not remembered | the same |
| A new start survives another choice (the parent's repair taken out) | is read once when another pack is opened while the list is read again |

The other two are "is read again with what stands around it once Charter can be reached again", for the parent's `retry()`, and "is not asked about when it fits in one page and nothing changed since the facts", which stays true with #82. No break was made for these two. That the check of the first reading is cleared for a list of one page has no effect that a test could see.

## After the landing pass

One finding changed the code, in two steps: the revision of the first page stayed unknown although the facts, read later, showed it; and after the first repair it was forgotten again after one press. The tests stand under "and whose facts could be read only later, but before another pack changed". Each failed before the repair it is for:

- first repair, "goes on" after one change: AssertionError: expected [ 'foundation/artifacts?pageCursor=2' ] to deeply equal [ …(2) ]
- second repair, "goes on, also after the next change": AssertionError: expected [ 'foundation/artifacts?pageCursor=4' ] to deeply equal [ …(2) ]
- second repair, "goes on once the question about its revision is answered": AssertionError: expected [ 'foundation/artifacts?pageCursor=2' ] to deeply equal [ …(2) ]

The first is now the first half of the second. All 36 tests of `pack-replaced.spec.ts` pass.
