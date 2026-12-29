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

## R4 Reading again

`ActivationState.reloadAll()` reads seven things again, but not `offering` (nor `kinds`, which another mission does). It is called by the button "Read again", after a stale revision, and by `perform()` after every write that may have changed something. Only the first two are the person asking for a new look.

What becomes of a choice that is not saved, on main:

| What the new answers say | The choice |
|---|---|
| the same stored roots | stays: `chosen` depends on the stored roots alone, and `rootPackIds` compares by content |
| other stored roots | starts again from them, without a word. Pull request 23 pins that it starts again |
| the activation cannot be read | the section goes, and the choice with it; without a word |
| the offering cannot be read | on main it stays: the frame hides the chooser, but the page keeps it |
| a pack ticked but not stored left the offering | its box goes, and it is neither counted nor sent; without a word |

On the mission on refused packs a failed read of the offering is a loss too: its chooser stands inside the block of the offering's answer. All but the first are then losses the person does not see. Before #47 is repaired the last cannot happen by "Read again".

Charter refuses a document that names a pack twice (`422 activation_invalid`), so the stored roots hold no doubles.

## R5 "New activation"

It passes no stored roots, so no box can be unlisted there. `ordered()` is unchanged.

## R6 The other open work

- Pull request 23 pins that an unlisted stored pack keeps its place. Its tests find a box by the first `span` of its label, which must stay the pack's id.
- The mission on the filters works on `kinds` in the same state.
- The mission on refused packs hides the chooser when the offering has no packs. With stored roots the chooser has boxes to show, so that condition has to look at them too.

## R7 Reviews of the spec, the plan and the tasks

| Finding | Severity | Outcome |
|---|---|---|
| Unticking a pack that is neither stored nor on offer removes its box under the focus | should fix (both reviewers) | folded: the box stays |
| A tick made while the page reads again after a save is dropped, with a message about it | should fix | folded: the chooser is disabled meanwhile |
| Changing the line of the button "Read again" conflicts with the open graph change | should fix | folded: `reloadAll()` gains the offering, the write calls a narrower method |
| Most lines of the documentation around the bullet conflict with open branches | should fix | folded: only its inner lines change |
| Two tests named "red" are green on the unfixed code; others need another break | should fix | folded: named as guards with their breaks |
| Nothing pins that no chooser is there without any box | should fix | folded: a test with neither packs nor roots |
| FR-008 promises more than the plan gives when the activation cannot be read | should fix | reported; became #52 and is repaired here (FR-009) |
| The message may not be announced | should fix | folded: the status element is always there |
| The message goes beyond the titles of the issues | nit | kept: the orchestrator asked that no choice is lost unseen |
| A stored root named twice would be counted twice | nit | Charter refuses such a document |

## R8 Review of the work package

No blocker and nothing that should be fixed before approval; five nits.

| Finding | Outcome |
|---|---|
| The message that the choice started again vanished when the stored packs changed once more before a tick | folded, with a test (#47) |
| "Reading Charter again…" stood twice in the section | folded, with a test (#52) |
| After a failed read the message comes back together with its element, and may then not be announced | kept: the message is on the screen; the frame that shows the failure takes its content off the page |
| No page test for a failed read followed by other stored packs | folded: a test |
| A comment could be read in two ways | folded |
