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
- **Decision**: do not say that this pack can be registered after the removal. **Rationale**: it can also be held under a third id, or miss a dependency. "The id is free" is all that is certain.

## Tests that pinned the old offer

All in `web-ui/src/app/features/charter/pages/registration.spec.ts`. None is deleted without its claim being kept elsewhere.

| Test | Change | Reason |
|---|---|---|
| "says another pack holds the id, and still offers to replace it" | expects only Preview and the way on | It pinned the offer issue #42 reports. |
| "replaces at the held revision of the pack id, whatever the descriptor id" | sends from the own-pack form | The row has no such button. The claim (the precondition follows the pack id) still matters there. |
| "shows Charter's refusal to replace another pack as it came" | presses Preview | Preview is what the row still sends; Charter gives the same refusal to a dry run. |
| "says both when another pack holds the id and this pack is held under another" | expects only Preview | As the first. |
| "says nothing of a descriptor id the held pack does not name" | expects "asks Charter to replace it whole" | The sentence promised a replacement. |
