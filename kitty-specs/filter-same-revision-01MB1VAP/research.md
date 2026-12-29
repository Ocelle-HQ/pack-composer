# Research: One revision after a filter

## Reproduced

In a test on `claude/mission-one-pack-revision` at `2f4d77a` (the code of #79 is not in it yet), with the page of a pack and that of an activation and a stand-in for Charter. It is changed after the page opened, then a kind is chosen. In both cases the list shows the row of revision 2, the header still says revision 1, and nothing is said:

```
After a filter on 'a pack' that changed meanwhile > the facts and the list are of one revision, or the page says that they are not
After a filter on 'an activation' that changed meanwhile > the facts and the list are of one revision, or the page says that they are not
AssertionError: expected false to be true
```

The assertion before it, that the list shows the new row, holds in both.

## What Charter says

In the repository of Charter, at `ee16dde`:

| Question | Answer | Where |
|---|---|---|
| What marks the list of an activation? | `revision` and `governanceFingerprint` on each page | `contracts/charter/schemas/EffectiveArtifactList.yaml` |
| What does the governance fingerprint cover? | The ids and files of the packs of the activation's closure alone. "A change to a pack outside the closure leaves it unchanged. With revision, it ties the answer to both the document and the packs of its closure." | the same |
| Does it depend on the filters? | No. The entity tag does, this does not | the same; `paths/activations_activationId_artifacts.yaml` on `ETag` |
| What marks the list of a pack? | Only the source fingerprint, for all packs | `kitty-specs/one-pack-revision-01MB1TDX/research.md` |

So an activation can be judged from what the page has already. A pack needs its revision read once more when the source fingerprint moved.

## Who has a filter

The pages of a pack (kind) and of an activation (kind, state). Both use `pagedList()`.

## Review of the specification and the plan

Two fresh reviewers: one with the profile of an architect, one with that of a designer.

| Finding | Outcome |
|---|---|
| The revision that a write names comes from another read than the one above the list, so it can be newer without a word | compared as well |
| Presets, tensions, skipped and documents can differ among themselves | not a matter of the list; the specification now says what is compared and what is not |
| A list that fails after a write would bring a note that no press ends | nothing comes or goes while facts or list are missing |
| A failed check would be held against facts that were read later with the same source fingerprint | the same source fingerprint always decides |
| A filter during a write would report the person's own change | a write under way counts as reading |
| The summary of an activation that cannot be read says nothing | true today; reported on its own. The note and its button stay |
| A list that starts over and fails, then another filter: the rest of the page is read again without a press | in the code of the base; reported on its own |
| The note would move the filter that is in use, and could be out of sight | it stands between filter and list |
| A press that does not help is silent | the sentence gives way while Charter is asked, and is said again |
| "Different revisions" is wrong when only a pack changed | "may not match" |
| The focus after each outcome was not said | written down; follows from the place and from the note that stays |
| Small muted text lacks contrast on the caution colour in the fallback theme | the text of the note about a stale write |
| The button can lose a choice of packs that is not saved | as "Read again" does today, and never by a filter; the orchestrator agrees. `claude/unlisted-roots` settles what a new reading does to it, for both buttons |
| "Focus stays on the filter" passes today | a guard of its own, FR-006 |
| `follow` need not change | the list says its first page instead |

## Review of the tasks

By a fresh reviewer, who built a rough prototype of the plan in a copy.

| Finding | Outcome |
|---|---|
| A list read before the pack was replaced, facts after it: the later check has the revision of the facts, so the note is missing | the check counts only for facts that were there before the list, or with the fingerprint of the page; tests in both orders |
| Then a change of another pack in that moment brings the note | accepted, named in the specification; not after a filter |
| `pages/refused-section.spec.ts` counts the reads of a pack whose facts are refused | nothing is asked while there are no facts |
| The base plans a guard "a list of one page, with no second read of the pack" | it holds here while the fingerprint is the same; told to the orchestrator |
| Some guards cannot pass on the unfixed code | sorted anew |
| The sentence could come back for a moment while the pack is asked about | a press is answered only after that |
| The comparison with the summary could be left out unnoticed | a test for each of the two |
| The package did not say that it waits; 8 files, not 7 | corrected |

The session of the base reported the same case: facts and first reading of two revisions. It is User Story 3 now.
