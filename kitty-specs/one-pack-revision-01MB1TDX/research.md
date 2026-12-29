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
| Is there a mark of this pack alone? | `revision` of `GET /packs/{packId}`, also its entity tag: a digest of the bytes of this pack's files | `contracts/charter/paths/packs_packId.yaml`, `PackCommitStore.revisionOf` |
| Can a page be tied to a revision? | Yes. That read carries the fingerprint too, so two answers with one fingerprint saw the same files | the same |

So the same fingerprint proves that nothing changed. Another one proves nothing about this pack, and the revision settles it.

The host passes the header on (`host/src/server.mjs`). The adapter does not read it yet.

## Who shows a list by pages

`pagedList()` in `state/paged-list.ts`, on the pages of an activation and of a pack. Charter binds the places of an activation's list to its revision and its packs, and refuses them after a change. Only the list of a pack is concerned.
