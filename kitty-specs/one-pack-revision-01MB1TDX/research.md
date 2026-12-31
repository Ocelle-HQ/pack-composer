# Research: One revision in the list of a pack

## Reproduced

In a test on `claude/mission-load-more-after-change` (whose list is not changed yet), with the page of a pack, the real HTTP adapter and a stand-in for Charter with two artefacts to a page. The pack is replaced after the first page, then "Load more" is pressed.

```
AssertionError: expected [ 'one-1', 'one-2', 'two-3', 'two-4' ] to deeply equal [ 'one-1', 'one-2' ]
```

## What Charter says

In the repository of Charter, at `c76f68e`:

| Question | Answer | Where |
|---|---|---|
| Is the place bound to the revision? | No. It names a position, and Charter answers what follows it in the pack as it is now | `contracts/charter/paths/packs_packId_artifacts.yaml` |
| What does the fingerprint cover? | The files of **every** configured pack, in order | `contracts/charter/headers/CharterSourceFingerprint.yaml`; `ArtifactReadService.list` → `ConsistentRead.read` → `PackSources.fingerprint()`, `FileSystemPackSources` over `locations.all()` |
| Does it change without this pack? | Yes, with each change of another pack | as above |
| Can this pack change without it? | No. It covers each file that a pack is loaded from | `PackFileSet` |
| Can it be missing? | The contract requires it on every 200 of this read. A refusal never has it | the header's file |
| Is there a mark of this pack alone? | `revision` of `GET /packs/{packId}`, also its entity tag: a digest of the bytes of this pack's files, not of their names | `contracts/charter/paths/packs_packId.yaml`, `PackCommitStore.revisionOf` |
| Can a page be tied to a revision? | Yes. That read carries the fingerprint too, so two answers with one fingerprint saw the same files | the same |

`GET /packs/{packId}` carries the fingerprint in the released contract that the page pins (tag `contract-charter-v0.2.0-rc.10`) as well.

One limit is accepted: a file renamed by hand on Charter's disk changes the fingerprint and not the revision. No registration does that.

So the same fingerprint proves that nothing changed. Another one proves nothing about this pack, and the revision settles it.

The host passes the header on (`host/src/server.mjs`). The adapter does not read it yet.

## Who shows a list by pages

`pagedList()` in `state/paged-list.ts`, on the pages of an activation and of a pack. Charter binds the places of an activation's list to its revision and its packs, and refuses them after a change. Only the list of a pack is concerned.

## Review of the specification and the plan

By a fresh reviewer with the profile of an architect.

| Finding | Outcome |
|---|---|
| Another pack that changes between a page and the read of the pack would be reported as a change of this one | corrected: the revision after the page decides, whatever the fingerprints |
| The revision of the first page cannot be found out later | corrected: it is asked for at once, when the facts do not show it |
| A header that only one of the two reads lacks would block the list for ever | corrected |
| Without the header, the facts can be older or newer than the rows | corrected: facts count only with the same fingerprint |
| Another filter after a replacement shows new rows below old facts | true today without "Load more"; reported on its own, not repaired here |
| The revision does not cover names of files | recorded above |
| A view does not hold the fingerprint | the state of the pack keeps it |
| An answer that comes after the list began anew; a refusal between two parts | written down in the plan |
