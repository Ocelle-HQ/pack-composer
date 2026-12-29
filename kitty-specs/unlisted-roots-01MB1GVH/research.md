# Research: Every stored root has a box

Measured on 2026-12-29 with the released jar of `service-v0.1.0-rc.10` (contract `0.2.0-rc.10`) and packs of Open Packs `v0.4.0` placed in its configuration root. A pack was lost by moving its folder out; a closure was refused by asking in `testing/pack.yaml` for a version of `foundation` that is not there.

## R1 The fault in the code (main at 8d72e3f)

`pack-chooser.ts` makes its boxes from `packs()`, the offering. `chosen` and `ordered()` start from `initial()`, the stored roots. A stored root outside the offering is therefore chosen, counted and sent, and has no box.

## R2 Reading an activation with such a root

| Case | Offering | `GET /activations/{id}` |
|---|---|---|
| root `writing` lost | does not list it, no refused closure | `500 pack_unreadable`: "The activation builds on writing, which no pack is configured as any more." |
| closure of root `testing` refused | refused closure with `pack_dependency_out_of_range` | `500 pack_dependency_out_of_range` |
| a dependency of root `python` lost | refused closure with `pack_dependency_unknown` | `500 pack_dependency_unknown` |

The contract says the same of `getActivation`: "When the closure cannot be read the document is not served."

Without a document the page has no chooser. So the fault shows only when the two answers are of different moments: the pack goes between the read of the activation and that of the offering, or the offering was unavailable first and "Try again" reads it alone.

## R3 Saving

| What is sent | Precondition | Answer |
|---|---|---|
| root kept, or taken out | the entity tag read before the loss, as the page sends it | `412`: "... is not at the revision the request names ... read it again" (the tag covers the closure) |
| lost root kept, with or without another pack added | the revision the activations list shows | `422 activation_invalid`, `/packs/0/packId`, `unknown_pack`: "No pack is configured as 'writing'." |
| refused root kept, another pack added | none | `422 pack_dependency_out_of_range`, naming the packs |
| refused root kept, same packs | none | `500 pack_dependency_out_of_range` |
| lost or refused root taken out | the list's revision, or none | `200` |
| no pack at all | none | `422 activation_invalid`, `/packs`, `invalid_value` |

The problem view shows title, status, code, detail, violations and packs of each of these.

**Found on the way, not repaired here**: such an activation cannot be deleted or repaired in Pack Composer, while Charter takes a `DELETE` at the revision of the list (`204`). Reported to the orchestrator.

## R4 Reading the offering again

`chosen` depends on the stored roots alone, so an unsaved choice survives a new offering. A pack ticked but not stored that leaves the offering loses its box, and `ordered()` leaves it out: count, boxes and what is sent agree. When the activation is read again with the same roots the choice survives too (`rootPackIds` compares by content); with other roots it starts anew.

## R5 "New activation"

It passes no stored roots, so no box can be unlisted there. `ordered()` is unchanged.

## R6 The other open work

- Pull request 23 pins that an unlisted stored pack keeps its place. Its tests find a box by the first `span` of its label, which must stay the pack's id.
- The mission on refused packs hides the chooser when the offering has no packs. With stored roots the chooser has boxes to show, so that condition has to look at them too.
