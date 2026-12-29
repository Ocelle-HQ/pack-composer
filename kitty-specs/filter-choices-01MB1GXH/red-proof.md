# Red proof

Each test was written before the fix and run on the code without it. "Unfixed" means the code before that commit, with
only the new tests in place. A guard already passes there; for a guard, "red on" names the break that was made in the
fixed code to see it fail. Messages are shortened with "…", most of them by the test runner itself.

## #41, `web-ui/src/app/features/charter/pages/state-filter-choices.spec.ts`

On the unfixed code 2 tests fail and 1 passes.

| Test | Red on | Message seen |
|---|---|---|
| The choices are every state and the three states Charter can be asked for | unfixed | expected [ 'every state', 'active', …(5) ] to deeply equal [ 'every state', 'active', …(2) ]; received besides: "required", "locked", "skipped" |
| Each choice asks Charter for what it says, and none is refused | unfixed | expected [ Array(1) ] to deeply equal []; received: "The query parameter state is "required", which is not one of active, inactive or excluded." |
| guard: Charter's six counts stay above the list | break: the counts limited to the three states too | expected [ 'active2', 'inactive1', 'excluded0' ] to deeply equal [ 'active2', 'inactive1', …(4) ] |

## #45, `web-ui/src/app/features/charter/pages/kind-filter.spec.ts`

On the unfixed code 25 tests fail and 11 pass. "Both pages" means one test for a pack and one for an activation.

| Test | Red on | Message seen |
|---|---|---|
| The filter says why it has no kinds: refused (both pages) | unfixed | expected '' to contain 'Charter refused to list the kinds: Fo…' |
| the same: a host that cannot reach Charter, and no answer at all (both pages, 4 tests) | unfixed | expected '' to contain 'The kinds to filter by could not be r…' |
| It says that the kinds are being read until they are there (both pages) | unfixed | expected '' to be 'Reading the kinds' |
| It asks again, first refused or unavailable, and has the kinds and the focus once they are answered (both pages, 4 tests) | unfixed: there is no button | expected [ 'Artefacts', 'Presets', …(2) ] to include 'Try again', and for an activation expected [ 'Read again', 'Delete', …(11) ] to include 'Try again' |
| It says so when asking again fails: refused twice, refused then unavailable, unavailable then refused (both pages, 6 tests) | unfixed: there is no button | the same two |
| The focus stays where the person put it while the kinds were read again (both pages) | unfixed: there is no button | the same two |
| An activation that reads again has the kinds that were refused or unavailable before, on "Read again", and refused before a write (3 tests) | unfixed | expected [ 'every kind' ] to deeply equal [ Array(3) ] |
| It does not move the focus when no one asked at the filter | unfixed: the kinds do not come | expected [ 'every kind' ] to deeply equal [ Array(3) ] |
| It does not move the focus for a press that was answered before | unfixed: there is no button | expected [ 'Read again', 'Delete', …(11) ] to include 'Try again' |
| guard: the kinds offered are those of the page, and the list is asked for the chosen one (both pages) | break: the choice not handed to the page | expected undefined to be 'glossary', and for an activation expected undefined to be 'overlay' |
| the same | break: each page given the names of the other | expected [ Array(3) ] to deeply equal [ 'every kind', 'directive', …(1) ], and for an activation the reverse |
| guard: nothing more is said when Charter lists no kind for the filter (both pages) | break: no names taken for not read | expected 'The kinds to filter by could not be r…' to be '' |
| guard: the list of a pack, with more to load, and of an activation, with the State filter, while the kinds are refused, unavailable or being read (6 tests) | break: the list waits for the kinds | expected +0 to be 2 |
| guard: an activation that reads again does not read the kinds it has | break: the kinds always read again | expected 2 to be 1 |

The tests without a button stop at the button on the unfixed code, before the focus and the status line are tried. The
two tests that the focus does not move are guards of the fix. All of these were proved by breaks of the fixed code:

| Break | Tests red | Message seen |
|---|---|---|
| the focus not moved to the filter | asks again and has the kinds (4) | expected 'nothing' to be 'the Kind filter' |
| the focus moved without a press | no one asked at the filter; a press answered before | expected 'the Kind filter' to be 'nothing' |
| a press counts for ever | a press answered before | expected 'the Kind filter' to be 'nothing' |
| a press counts until the kinds come | a press answered before | expected 'the Kind filter' to be 'nothing' |
| the focus taken from another control | the focus stays where the person put it (2) | expected false to be true |
| the focus moved after a failure too | asking again fails (6), and 3 more | expected 'the Kind filter' to be 'Try again' |
| a button for each kind of failure | refused then unavailable, unavailable then refused (4) | expected 'nothing' to be 'Try again' |
| the button disabled while it asks | asks again and has the kinds (4) | expected true to be false |
| the button does nothing | every test that presses it (13) | expected '' to be 'Reading the kinds again…', and others |
| nothing said after another failure | asking again fails (6); a press answered before | expected '' to be 'The kinds still could not be read.' |
| the same said after the first failure | says why it has no kinds (6) | expected 'The kinds still could not be read.' to be '' |
| the kinds not read when the page reads again | the five tests of an activation that reads again and gets the kinds | expected [ 'every kind' ] to deeply equal [ Array(3) ] |
| the kinds read again only when they were refused | unavailable before, on "Read again" | expected [ 'every kind' ] to deeply equal [ Array(3) ] |
