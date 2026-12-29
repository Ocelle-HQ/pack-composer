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
