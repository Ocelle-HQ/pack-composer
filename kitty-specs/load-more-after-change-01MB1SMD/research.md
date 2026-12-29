# Research: Load more after a change

## Reproduced

On `claude/focus-after-retry`, in Chromium, with the built page, the real host and a stand-in for Charter that binds each place to the revision, as the contract says. 75 artefacts, 30 to a page; the activation is changed after the first page.

| Step | Rows | Below the list | Asked of Charter |
|---|---|---|---|
| opened | 30 | "Load more" | |
| "Load more", pressed three times | 30 | "Bad Request", 400, and "Load more", each time | the same place three times |
| "Read again" at the top | 30, all new | "Load more" | the start |
| "Load more" | 60 | "Load more" | the new place |

Charter's own explanation, shown in the refusal, ends with "read the first page again". The button below it does something else, and no button there does that.

## What Charter says

`contracts/charter/paths/activations_activationId_artifacts.yaml` in the repository of Charter, at `c76f68e`:

- A place binds the activation's revision, the packs of its closure, and the filters. Presented after one of them changed it is "a 400 Problem without a code, as is a malformed one or a pageSize out of range".
- `Problem.yaml`, on `detail`: "It is for a person to read; a client branches on the status, never on the detail."
- `packs_packId_artifacts.yaml`: the places of a pack's list are not bound to a change. A 400 without a code is a malformed place, or one for another kind.

## Who shows a list by pages

`pagedList()` in `state/paged-list.ts`, on the pages of an activation and of a pack, each with `app-later-page` below it. Nobody else sends a place.

## Which tests use a 400 without a code

They use it as an example of any refusal, and expect that the same place is sent again.

| Where | Branch |
|---|---|
| `state/paged-list-again.spec.ts`, `pages/later-page.spec.ts` | `claude/focus-after-retry` |
| `state/paged-list.spec.ts`, `pages/load-more.spec.ts` | `claude/16-test-gaps` |
| `state/paged-list-empty.spec.ts` | `claude/explorer-fixes` |

`claude/explorer-fixes` changes `paged-list.ts` where rows are added and where a list counts as empty, not where a refusal is kept.
