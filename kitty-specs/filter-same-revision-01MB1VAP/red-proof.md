# Red proof

`filter-after-change.spec.ts`, as it is after the landing pass, on the code of `claude/mission-one-pack-revision` at `e177463`: 51 fail and 19 pass. With the repair all 70 pass. (When the work package was reviewed, 43 of 61 failed on `370e350`.)

## Red

Each fails on the missing note, after the assertions that new rows stand below old facts.

| Tests | Message seen |
|---|---|
| After a filter: the note, one or no row, another filter, the filter for the state; "Read the list again" failed; the question refused, not answered; no fingerprint; only the document newer | expected '' to be 'This pack may have changed while the …', or 'This activation or one of its packs m…' |
| The first load in both orders; a list that starts over; the note beside the word below the list; another pack or activation | expected '' to contain the same |
| All that press the button | expected [] to deeply equal [ 'Read again' ] |
| The focus put elsewhere after a press | expected [] to deeply equal [ 'Read again' ] |
| The latest list is settled; another pack changes once more | expected undefined to be false: there is no comparison |

The first runs were red for wrong reasons: the stand-in gave packs without `dependsOn`, and the second link of a row was read as an artefact. Both were corrected before the repair was written.

## Breaks of the repaired code

Each was made alone on the code after the landing pass, with `filter-after-change`, `pack-replaced` and `refused-section` run on it.

| Break | Fails |
|---|---|
| the governance fingerprint is not compared | 6: a pack of the activation is replaced |
| the revision of the summary is not compared | 2: the first load; only the summary is older |
| the revision of the stored document is not compared | 3: only the document is newer; a press; a list that starts over |
| a write under way does not count as reading | 1: a filter chosen before the write is answered |
| reading does not count, on an activation, on a pack | 12, 6: after a write; a press |
| the same fingerprint does not decide at once | 2: facts that come later |
| facts newer than the list pass | 2: the first load; a press |
| without a fingerprint the pack is asked about at the first load, too | 2: `pack-replaced`, `refused-section` |
| without a fingerprint an unchanged pack is reported | 1 |
| only a fingerprint can tie the pack to the list | 1: another pack changes once more |
| an unknown revision passes | 4: the question refused, not answered; the first load; a press |
| a comparison that failed is not looked at | 1: the question breaks |
| nothing to compare counts as a difference | 1: facts that come later |
| the note does not stay as it was | 15 |
| it stays for another pack or activation | 2 |
| a question under way counts as a difference | 15 |
| a press is not remembered | 8 |
| the focus is not given to the list | 3 |
| the focus is taken from where it was put after the press | 6 |
| the button leaves out the list of a pack | 6 |
| the note and the later pages ask about the same page apart | 2 |
| the page reads again by itself | 52 |

The breaks for another pack or activation, for the focus put elsewhere, for another pack that changes once more and for a missing fingerprint passed at first. The tests for them were added then. That an earlier question does not answer for the latest list was code of its own at first; now Angular's `resource` sees to it, and its test stays.

## All

Web UI: 342 tests in 31 files pass, none of the existing ones changed. Host: 20 pass. The build passes without a budget warning.
