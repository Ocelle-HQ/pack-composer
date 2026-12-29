# Research

## What Charter does (service-v0.1.0-rc.10, source and running service)

- **Replacing**: `PackRegistrationService.requireSameIdentity` refuses a pack whose `pack_id` is not the stored one. Tried on the running service, `If-Match` at the held revision: 422 `validation_failed`, "The pack foundation is stored with pack_id …; a replace keeps the pack_id, and the upload declares …." The dry run gets the same answer.
- **Another id**: the same archive under another id gets 409 `registration_conflict`, "The name foundation is held by the stored pack foundation." From a source, the declared name must be the target id (`name_mismatch`). So registering under another id is no way out, and the page does not suggest it.
- **Removing**: `DELETE /packs/{packId}` exists. It needs `offering:publish`, registration switched on, and `If-Match` (or `*`). While an activation named the pack, the running service refused it: 409 `pack_has_dependents`. It also refuses while another pack or its artefact depends on the pack, and for a pack in a read-only location.
- **Pack Composer** does not offer removal: `host/src/operations.mjs` does not list `deletePack`, so the host refuses the call.

## Decisions

- **Decision** (proposed; the operator's answer is awaited, `01MB1GTT2PAB9V4B6XARZWG7B9`): leave out the write button on an `other` row and keep Preview. **Alternatives**: withhold Preview too (hides Charter's answer; untrue without notice if Charter changes); keep the button (the operator's decision of 2026-12-28; the row then says two opposite things).
- **Decision**: leave the button out instead of disabling it. **Rationale**: a disabled button hides its reason from keyboard users, and "Replace" is the wrong word here.
- **Decision**: the own-pack form keeps its button. **Rationale**: the page does not read the archive, so nothing is known to differ.
- **Decision**: say nothing about what a removal makes possible. **Rationale**: Charter keeps the version history of a removed pack, the pack can be held under a third id, or miss a dependency.

## Tests that pinned the old offer

All in `web-ui/src/app/features/charter/pages/registration.spec.ts`. None is deleted without its claim being kept elsewhere.

| Test | Change | Reason |
|---|---|---|
| "says another pack holds the id, and still offers to replace it" | expects only Preview and the way on | It pinned the offer issue #42 reports. |
| "replaces at the held revision of the pack id, whatever the descriptor id" | sends from the own-pack form, and also expects Charter's refusal of that write as it came | The row has no such button. The claim (the precondition follows the pack id) still matters there. |
| "shows Charter's refusal to replace another pack as it came" | presses Preview | Preview is what the row still sends; Charter gives the same refusal to a dry run. |
| "says both when another pack holds the id and this pack is held under another" | expects only Preview | As the first. |
| "says nothing of a descriptor id the held pack does not name" | expects "asks Charter to replace it whole" | The sentence promised a replacement. |

## Squad after the plan (contract lens, person lens): dispositions

| Finding | Disposition |
|---|---|
| "The id is free only once that pack is removed" is not always true and copies a rule | Folded: sentence dropped |
| Removal through Charter is not always possible (a link, a read-only location, dependents) | Folded: "if Charter allows it" |
| Preview sends nothing when the held revision could not be read | Folded: the sentence about Preview is left out there |
| The operator rejected this very option; the plan did not say so | Folded: Charter Check |
| "Register" stays on a pack held under another id, which Charter refuses too | Folded: Charter Check says why the two differ |
| "The id", "that pack": unclear beside two descriptor ids and a third id | Folded: "the other pack", as in the row's first line |
| The notice's `pack_id` and the form's "Pack id" are two things | Folded: the notice says that the descriptor id is the `pack_id` |
| The comparison needs a held id | Folded: shown only with one, tested both ways |
| A screen reader user on Preview does not hear why the other button is missing | Folded: `aria-describedby` |
| Missing tests: unreadable revision, refused closure, held pack gone after a new read | Folded: WP01, T001 |
| The paragraph above the table says "replaced only if it is still at the revision shown" | Left: it names a condition, promises no replacement, and pull request 40 has the same paragraph |

## Check after the tasks: dispositions

| Finding | Disposition |
|---|---|
| No test where the index names no address for archives | Folded: WP01, T001 |
| WP01 names no owner for axe and the running Charter | Folded: Definition of Done |
| The description would pass with duplicate ids | Folded: a test with two such rows |

## The built page against Charter rc.10 (Open Packs v0.4.0, another pack placed as `foundation`)

| Step | Before | After |
|---|---|---|
| Buttons of the row | Preview, "Replace the other pack held as foundation" | Preview |
| Preview | Charter's 422, shown as it came | the same |
| Removing the other pack through Charter's API, then reading the page again | not tried | 409 while an activation names it; then 204; the row says "not held" and offers "Register", which succeeds |
| axe on the page, both tabs | 1 `color-contrast` | the same 1 |
