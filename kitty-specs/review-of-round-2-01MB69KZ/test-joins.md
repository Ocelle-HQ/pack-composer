# Tests that were joined

A test went only where another one fails on the same breaks. For each file the product was broken in one place at a time, and the tests from before and after the join were run on it. No break that the old tests caught gets past the joined ones.

## 71: later-page.spec.ts, 42 tests to 23

The part below a list is one component on two pages. All of what it does is tested on the page of a pack; on the page of an activation, that it is connected: it shows, keeps the focus while it reads, and hands it to the first new row.

| Break | Old tests that fail (of 42) | Joined tests that fail (of 23) |
|---|---|---|
| pack: no view | 15 | 11 |
| pack: always more | 9 | 5 |
| pack: never more | 21 | 20 |
| activation: no view | 11 | 2 |
| activation: always more | 5 | 1 |
| activation: never more | 21 | 3 |
| activation: button not connected | 17 | 3 |
| activation: first new row unknown | 4 | 2 |
| focus is taken from where the person put it | 2 | 1 |
| focus is taken also when it was outside | 4 | 2 |
| focus only when lost | 8 | 4 |
| nothing below the list takes the focus | 12 | 6 |
| reason goes while read | 4 | 2 |
| asked twice | 2 | 4 |
| no aria-disabled | 2 | 2 |
| first row wrong | 6 | 3 |
| scrolls | 8 | 4 |
| frame acts before | 21 | 11 |
| row number kept on reading anew | 2 | 1 |
| focus is not handed on (again, it did not compile before) | 24 | 14 |

## 86: page-size.spec.ts moved

Its two tests are in `charter-http.adapter.spec.ts` now, with a third for a pack. None went.

## 89: pack-replaced.spec.ts, 36 tests to 33; fingerprint.spec.ts, 2 to 1

"Goes on" and "stops" without a fingerprint were three tests each, and are three that do both, one after the other. "Fits in one page" was three tests and is two. The two tests of the fingerprint are one, in `charter-http.adapter.spec.ts`. The numbers count both files, and on the right also the other tests of the adapter.

| Break | Old tests that fail (of 38) | Joined tests that fail (of 58) |
|---|---|---|
| the revision of the first page is asked for late | 7 | 4 |
| without a fingerprint the list always goes on | 3 | 3 |
| two missing fingerprints count as the same | 3 | 3 |
| a missing fingerprint of the pack counts as another one | 1 | 1 |
| a missing fingerprint of the page counts as another one | 1 | 1 |
| the read of the pack is trusted whatever its fingerprint | 2 | 2 |
| the latest read is taken without a fingerprint | 1 | 1 |
| the latest read is taken whatever its fingerprint | 5 | 5 |
| the latest read is never taken | 7 | 7 |
| the fingerprint of the last page is not kept | 1 | 1 |
| another revision goes on | 12 | 12 |
| an unknown revision goes on | 2 | 2 |
| later pages are not checked | 21 | 21 |
| a list of one page is asked about | 1 | 1 |
| the sentence is not said | 13 | 13 |
| the adapter drops the fingerprint | 13 | 13 |

## 93: filter-after-change.spec.ts, 75 tests to 70

The note is one component. What it does by itself is tested on one page: it leaves the focus where the person put it, and is not said again. What a page does for it is still tested on each. That it stands beside the word that the list does not go on is one test per page, because the tests of a list that starts over have the other half.

| Break | Old tests that fail (of 75) | Joined tests that fail (of 102) |
|---|---|---|
| activation: start over is not told | 1 | 1 |
| pack: start over is not told | 3 | 3 |
| activation: start over stays after Read again | 3 | 4 |
| pack: start over stays after Read again | 3 | 2 |
| activation: start over comes along | 1 | 1 |
| pack: start over comes along | 1 | 1 |
| pack: start over needs the facts | 1 | 1 |
| pack: compared although it started over | 1 | 1 |
| activation: summary revision not compared | 2 | 2 |
| activation: governance fingerprint not compared | 6 | 1 |
| activation: document not compared | 2 | 2 |
| activation: said while a write is under way | 1 | 1 |
| pack: revision before and after not used | 1 | 1 |
| pack: moved fingerprint ignored | 2 | 3 |
| pack: same fingerprint not enough | 2 | 2 |
| pack: always asked without fingerprints | 0 | 1 |
| pack: a failed question says nothing | 1 | 1 |
| pack: asked twice for a page | 1 | 2 |
| note goes when something cannot be read | 15 | 14 |
| note comes along to another one | 2 | 2 |
| focus not given to the list | 5 | 4 |
| focus taken from where it was put | 0 | 0 |
| focus taken when it was outside | 19 | 14 |
| pressed is not shown | 8 | 7 |
| pressed stays | 8 | 9 |
| note: activation button not connected | 14 | 8 |
| note: pack button not connected | 12 | 12 |
| activation: list keeps its reading out of it | 4 | 3 |
| pack: another filter ends the note after a start over | 0 | 1 |
| activation: another filter ends the note after a start over | 0 | 1 |
| pack: a list goes on when the revision was the same before and after | 0 | 1 |

Eleven tests went, and six came for what the reviews asked for. The numbers on the right count `pack-replaced.spec.ts` too. "Focus taken from where it was put" passes these files and fails in later-page. The last three breaks are from the reviews: none of these tests caught them before.

The tests that changed because the behaviour did are in `red-proof.md`.

## 90: focus-while-changing.spec.ts, 44 tests to 38

That a button is there to press again after a refusal, and after no answer, was tested on seven buttons. The four in the list are told by one input, so it is tested on one of them, and on "Apply", "Save packs" and "Create activation", which each have a condition of their own. The first version left out these three as well; the review showed two breaks that got past it, the last two below. The numbers on the right count `hold-focus.spec.ts` too, which has three tests more.

| Break | Old tests that fail (of 44) | Joined tests that fail (of 53) |
|---|---|---|
| hold: does not enable | 0 | 2 |
| hold: not held | 0 | 1 |
| hold: stays enabled when not taken | 0 | 1 |
| hold: stays held when not taken | 0 | 1 |
| moved row: focus not given back | 1 | 1 |
| row gone: nothing | 5 | 5 |
| row gone: always the first | 4 | 4 |
| row gone: past the end | 1 | 1 |
| table looks after the section | 0 | 0 |
| notice: tab gets nothing | 4 | 4 |
| focus taken although it was elsewhere | 21 | 18 |
| focus given although nothing had it | 12 | 12 |
| disabled at once | 11 | 15 |
| not said to be unavailable | 11 | 16 |
| a second press goes through | 3 | 4 |
| apply: plain disabled | 1 | 1 |
| packs: plain disabled | 3 | 3 |
| stays unavailable after a refusal | 1 | 1 |
| Save packs is locked after a refusal | 1 | 1 |
| Apply is locked after a refusal | 1 | 1 |

"The table looks after the section" passes the tests from before and after: in this case the table is asked first in either phase, and the phase says that it must be so.

## 91: stale-notice.spec.ts, 23 tests to 20

"Read again" and "Read it again" call the same function. The three tests of what can come of it are on the first only. That each is connected to all of it is tested on both. For a delete that went by the list both stay, because only that shows that "Read it again" reads the list too.

| Break | Old tests that fail (of 23) | Joined tests that fail (of 20) |
|---|---|---|
| reread reads only the activation | 1 | 1 |
| reread is not connected | 6 | 3 |
| reread closes at once | 5 | 3 |
| never goes | 19 | 16 |
| goes for every outcome | 3 | 3 |
| list counts always | 2 | 1 |
| activation does not count | 16 | 13 |
| list counts while the activation is read | 2 | 2 |
| tab gets nothing | 1 | 1 |
| the page hands on focus from anywhere | 0 | 0 |
| list does not count (again, it did not compile before) | 3 | 3 |

The last but one passes before and after the join: when the focus is lost elsewhere on the page, the section that had it takes it first.

## In all

The last link has 952 web UI tests now and had 987 before the review: 35 fewer, with the new ones counted.
