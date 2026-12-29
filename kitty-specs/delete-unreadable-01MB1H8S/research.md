# Research: Delete an activation Charter cannot read

Measured on 2026-12-29 against the released jar of `service-v0.1.0-rc.10` (contract `0.2.0-rc.10`) on Java 25, with the 19 packs of Open Packs `v0.4.0` placed in a configuration root of its own.

## R1 The fault is real on the current main (8d72e3f)

| What was done to the packs | Read of the activation | In the list |
|---|---|---|
| the pack it names was taken away | `500 pack_unreadable` | with its revision |
| a pack its pack depends on was taken away | `500 pack_dependency_unknown` | with its revision |
| a pack its pack depends on got a version out of range | `500 pack_dependency_out_of_range` | with its revision |
| nothing, but the stored document was damaged | `500 internal_error` | under `unreadable`, no revision |
| nothing, but the stored document has a retired member or an unknown schema version | `500 internal_error` | under `unreadable`, no revision |

`/packs`, `/tensions` and `/skipped` of such an activation answer the same `500`. No answer carries an entity tag. None carries the member `retryable`.

## R2 The delete

| `If-Match` | Answer |
|---|---|
| the list's revision in double quotes | `204` |
| the same again, the activation being gone | `412` |
| another revision | `412` |
| the revision without quotes | `400` |
| the entity tag read before the pack went | `412` |
| any revision, on an activation under `unreadable` | `412` |

The contract says the same (`activations_activationId.yaml`): the delete "reads no packs for a quoted revision", and a document that does not decode is deleted only without `If-Match` or with `*`. Both are ruled out here (C-001), so such an activation stays.

The revision is a digest of the stored document: two activations with the same content have the same revision. A revision shown for one activation must never be sent for another.

## R3 When the path applies

**Decision**: the read was refused with `500` or `422`, and then the list decides. Charter answers `401`, `403`, `404` and `400` before it looks at the document, `503` when it is busy, and an answer that never came is no refusal. The contract names `422` beside `500` for a document that does not decode; it was not seen from this release.

**Not chosen**: a list of codes. The contract names more than ten for this read; the damaged documents answer `internal_error`, which says nothing about packs.

## R4 Where the code decides today

| Place | Today | Here |
|---|---|---|
| `activation.state.ts` `etag`, `canWrite` | only from the read | unchanged; they decide every other write |
| `activation.state.ts` `perform()` | needs the tag and the document | unchanged for a readable activation |
| `activation.state.ts` `reloadAll()` | reads each section again | also the list, when it was read |
| `activation-editor.ts` | one intention, one operation; maps the answer to an outcome | the same mapping for the delete at the list's revision |
| `write-outcome.ts` | "changed since this page read it" on `412` | other words when the page read the list |
| `activation.page.ts` | "Delete" and its confirmation | which revision, and the words |
| host, port, adapter | the list and the delete with `If-Match` are there | unchanged |

## R5 Review of the spec and the plan

One fresh reviewer, no blocker.

| Finding | Severity | Outcome |
|---|---|---|
| The list would start from loading and load twice when the activation is read again, because its parameter reads the activation's view | should fix | folded: the id is a `computed` of its own; tested |
| Where the path does not apply, the list's view says "loading" for ever | should fix | folded: the section is shown only while that id is there |
| An answer that comes after the address changed would be reported on the other activation | should fix | folded for this delete; the other writes are as today (reported) |
| The revision may not fit the confirmation | should fix | measured in Chromium before the package is closed |
| The words of the confirmation could switch while it closes | nit | folded: the target stays until the next opening |
| "It found the activation" says too much of a `500`; `stale_input` passes too; "no revision" cannot happen by contract; a wrong count of files | nits | folded |

## R6 Review of the work package and its tests

The same reviewer, no blocker.

| Finding | Severity | Outcome |
|---|---|---|
| Only a refusal was tested as a late answer, not a success | should fix | tested |
| A repair with a list of codes would pass | should fix | one test uses a code Charter does not have; the damaged document answers `internal_error` as measured |
| Many tests are red only because "Delete" is disabled | should fix | [red-proof.md](red-proof.md) breaks each part alone; the package says which tests are guards |
| Where the revision comes from, "it is gone", why the list is refused, a `500` to the delete, the target of another activation | nits | tested |

## R7 Review of the package

A fresh reviewer approved it.

| Finding | Severity | Outcome |
|---|---|---|
| Nothing tests that a second delete is held back while the first is awaited | should fix | tested, with its breaks |
| The README says of every unreadable activation that it can be deleted | should fix | corrected |
| A comment gives two reasons for the refusal as the only ones; names in the plan differ from the code; a long line in the README | nits | folded |
