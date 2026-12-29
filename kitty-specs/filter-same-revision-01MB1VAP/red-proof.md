# Red proof

`filter-after-change.spec.ts`, as committed, on the code just before the repair: 43 fail and 18 pass. With the repair all 61 pass.

## Red

Each fails on the missing note, after the assertions that new rows stand below old facts.

| Tests | Message seen |
|---|---|
| After a filter: the note, one or no row, another filter, the filter for the state; "Read the list again" failed; the question refused, not answered; no fingerprint; only the document newer | expected '' to be 'This pack may have changed while the …', or 'This activation or one of its packs m…' |
| The first load in both orders; a list that starts over; the note beside the word below the list; another pack or activation | expected '' to contain the same |
| All that press the button | expected [] to deeply equal [ 'Read again' ] |
| The latest list is settled | expected undefined to be false: there is no comparison |

The first runs were red for wrong reasons: the stand-in gave packs without `dependsOn`, and the second link of a row was read as an artefact. Both were corrected before the repair was written.

## Breaks of the repaired code

Each was made alone, with `filter-after-change`, `pack-replaced` and `refused-section` run on it.

| Break | Fails |
|---|---|
| the governance fingerprint is not compared | 4: a pack of the activation is replaced |
| the revision of the summary is not compared | 2: the first load; only the summary is older |
| the revision of the stored document is not compared | 3: only the document is newer; a press; a list that starts over |
| a write under way does not count as reading | 1: a filter chosen before the write is answered |
| reading does not count, on an activation, on a pack | 12, 2: after a write; a press |
| the same fingerprint does not decide at once | 1: facts that come later |
| facts newer than the list pass | 2: the first load; a press |
| without a fingerprint the pack is asked about at the first load, too | 2: `pack-replaced`, `refused-section` |
| an unknown revision passes | 4: the question refused, not answered; the first load; a press |
| nothing to compare counts as a difference | 1: facts that come later |
| the note does not stay as it was | 15 |
| it stays for another pack or activation | 2 |
| a question under way counts as a difference | 4: another pack changed; put back; a press; another pack opened |
| a press is not remembered | 8 |
| the focus is not given to the list | 3 |
| the button leaves out the list of a pack | 6 |
| the note and the later pages ask about the same page apart | 1: `pack-replaced` counts it |
| an earlier question answers for the latest list | 1 |
| the page reads again by itself | 46 |

The break for another pack or activation and that for an earlier question passed at first. The tests for them were added then.

## All

Web UI: 329 tests in 31 files pass, none of the existing ones changed. Host: 20 pass. The build passes without a budget warning.
