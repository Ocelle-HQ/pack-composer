# Red proof

Each test was written before the repair it belongs to and run on the code without it. A guard passes there; for a guard, "red on" names the break that was made in the finished code to see it fail. Messages are shortened with "…".

## #46: a box for every stored root (12 red, 3 guards)

`organisms/pack-chooser-unlisted.spec.ts`

| Test | Red on | Message seen |
|---|---|---|
| has a box after the packs on offer, ticked and marked | unfixed | expected [ 'foundation', 'python' ] to deeply equal [ 'foundation', 'python', 'gone' ] |
| shows no version, no level and no reason | unfixed | There is no box for gone |
| is counted with a box to show for it | unfixed | expected [ 'foundation', 'python' ] to have a length of 3 but got 2 |
| can be taken out | unfixed | There is no box for gone |
| is back at its place when it is ticked again | unfixed | There is no box for gone |
| guard: stays at its place in a save that does not touch it | break: the stored order is lost | the test fails |
| has a box when nothing is on offer | unfixed | expected [] to deeply equal [ 'gone', 'foundation' ] |
| keeps its box and its tick when it is stored, and loses the mark when it is back | unfixed | expected [] to deeply equal [ 'foundation' ] |
| keeps its box when it was chosen but not saved and is then taken out | unfixed | There is no box for python |
| keeps its box and its tick when it was chosen but not saved, and is sent as shown | unfixed | expected [ 'foundation' ] to deeply equal [ 'foundation', 'python' ] |

`pages/activation-roots.spec.ts`

| Test | Red on | Message seen |
|---|---|---|
| are sent without the one taken out, each with all the document said of it | unfixed | There is no box for lost |
| are shown and can be taken out when nothing is on offer | unfixed | expected [] to deeply equal [ 'gone', 'foundation' ] |
| stay as chosen when Charter refuses to store them, below Charter's words | unfixed | expected [ 'foundation', 'python' ] to deeply equal [ 'foundation', 'python', 'gone' ] |
| guard: leave nothing to show when the document names none and none is on offer | break: no condition on the chooser | the test fails |
| guard: do not appear on the page that creates an activation | break: every box is marked | the test fails |

## #47: "Read again" (5 red, 3 guards), run on the code with #46 repaired

| Test | Red on | Message seen |
|---|---|---|
| starts again from them, and the chooser says so until the next tick (`organisms/pack-chooser-restart.spec.ts`) | unfixed | expected 'Packsfoundation4.0.0…' to contain 'The stored packs changed, so your cho…' |
| guard: is not said to start again when the stored packs are now those chosen | break: says so after a save too | the test fails |
| guard: is not said to start again when there was none | break: always says so | the test fails |
| reads the offering too, and the boxes follow it | unfixed | expected [ 'foundation' ] to deeply equal [ 'foundation', 'python' ] |
| reads the offering too after a stale revision | unfixed | expected [] to deeply equal [ 'python' ] |
| keeps a choice that is not saved, also while the offering cannot be read | unfixed | expected '…' to contain 'Charter is unavailable' |
| the same, for the choice itself | break: the chooser stands in the offering's answer | the test fails |
| guard: does not read the offering after a write | break: it does | the test fails |
| takes no tick and no save until the answer is in | unfixed | expected [ false, false, false ] to deeply equal [ true, true, true ] |

## #52: a failed read of the activation (2 red, 1 guard), run on the code with #46 and #47 repaired

| Test | Red on | Message seen |
|---|---|---|
| says so among the packs when the read is refused, and keeps a choice that is not saved | unfixed | expected '' to contain 'The activation builds on a pack that …' |
| the same when the read is not answered | unfixed | expected '' to contain 'The local host did not answer.' |
| guard: starts from what is stored when it is another activation | break: the roots of another activation are kept | the test fails |

## The review of the work package

Its reviewer made 11 breaks of their own; 10 were caught, and the last one touches no requirement. Tests added for its findings:

| Test | Red on | Message seen |
|---|---|---|
| #47: is still said to have started again when they change once more before the next tick | before the finding was folded | expected 'Packsfoundation4.0.0…' to contain 'The stored packs changed, so your cho…' |
| #52: says once in the section that Charter is being read again | before the finding was folded | expected 2 to be 1 |
| guard, #52: says that the choice starts again when other packs are stored after a read that failed | the code before #52 | expected 'The packs it builds on Changing these…' to contain 'The stored packs changed, so your cho…' |

## Green

| Commit | Web UI tests | Build |
|---|---|---|
| the mission on refused packs, before this one | 85 | |
| #46 | 100 | passes |
| #47 | 108 | passes |
| #52 | 111 | passes |
| the second landing pass of the mission on refused packs merged, and the review folded | 116 | passes |

These are the commits as they were made. For those of the clean branch, with the findings folded in, see `landing-review.md`. The 20 host tests pass at the end. The 77 web UI tests of main are among those that pass, unedited.
