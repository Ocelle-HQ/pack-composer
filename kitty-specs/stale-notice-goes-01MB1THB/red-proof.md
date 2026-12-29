# Red proof

`pages/stale-notice.spec.ts` was run on the code just before the fix: 18 of 23 tests fail. Messages are shortened with "…"; "the notice" stands for its text.

| Test | Message seen |
|---|---|
| "Read again": the notice stays until the answer and is gone then; the same revision; after a reading that was refused or not answered (4 tests) | expected … not to contain the notice |
| "Read it again": the notice stays until the answer; when the reading is refused or not answered (3 tests) | expected … to contain the notice |
| The focus stays on "Read again" while the notice goes | expected … not to contain the notice |
| "Read it again" keeps the focus until the notice goes | expected 'Packs' to be 'Read it again' |
| "Try again" in a section; an open confirmation; a second change meanwhile; a reading asked for before the change; coming back to the activation (5 tests) | expected … not to contain the notice |
| The delete at the revision of Charter's list, "Read again": with the new list, with the activation, after a failure (3 tests) | expected … not to contain the notice |
| The same, "Read it again" | expected … to contain the notice |

Guards, which pass there: the three other notices stay; the notice goes after "Read it again" at the same revision; the notice about the list stays when only the activation was asked for.

## Breaks

Each part of the fix was broken alone, and the 86 tests of the notice, the focus and the late answers were run.

| Break | Tests that fail |
|---|---|
| what is told on coming back does not remember the readings before it | 1 |
| any refusal counts as stale | 1 |
| any outcome counts as stale | 5 |
| a reading that is under way counts | 8 |
| a reading asked for before the notice counts | 2 |
| a reading without an answer counts | 7 |
| the list never counts | 3 |
| the list counts although it was not asked for | 6 |
| the list counts for every stale write | 2 |
| the list counts while the activation is being read | 2 |
| the focus moves wherever it was | 2 |
| the focus is not handed on | 4 |
| the notice closes at the press of its own button | 5 |
| the notice is not closed | 20 |

The first review found the first row missing: the test for coming back read nothing before, so it did not notice that break. It does now.

## With the fix

311 web UI tests (288 of the base, none of them edited) and 20 host tests.

The production build gives no warning.
