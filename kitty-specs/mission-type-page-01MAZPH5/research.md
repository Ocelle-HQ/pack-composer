# Research: The page of a mission type

Checked on upstream `main` at `8d72e3f`, against Charter's contract at tag `service-v0.1.0-rc.10` and against that release running with all packs of Open Packs `v0.4.0`. The activation `my-project` names `general-purpose` and has the preset `minimal` applied, which puts `software-dev` in force.

## The defect is real

`GET /api/v1/activations/my-project/artifacts/mission_type/software-dev` answers 200 with exactly `kind`, `id`, `packId`, `missionType` and `_links`. The contract says why: the path of a mission type is a read of its own (`getEffectiveMissionType`), answered in the envelope of a pack's artefact, and "this templated read does not serve it".

| Shown | Cause in `effective-artifact.page.ts` |
|---|---|
| link to `/packs/foundation/mission_type/undefined` | built from `e.artifactId`; the answer has `id` |
| "Required: no" | `e.required ? 'yes' : 'no'` |
| empty badge, empty Revision and Governance fingerprint | printed without asking whether they are there |
| "mission_type under", without the activation (not in the report) | `e.activationId` |
| "—" for Reason and Policy | a dash stands for an absent value |

`EffectiveArtifact` and `EffectiveArtifactDetail` declare these members as always there, and the fixture port has no mission type under an activation at all: it refuses the read.

## The other kinds, one effective read each

| Kind | Members missing from what the page prints |
|---|---|
| directive, tactic, paradigm, styleguide, toolguide, procedure, agent_profile, glossary, routing_catalog | none (`enforcement` where it does not apply; the page leaves it out already) |
| skill | none by the contract; no pack of the release holds one in this activation |
| asset | `state`, `reason`, `required`. The contract: "it carries no state, reason, required [...], which would be invented". **Same fault**: empty badge and "Required: no". The page is reached by address only; no list links to it |
| anti_pattern | Charter answers 404 `kind_not_found` |

## Other pages that read the same answers

| Place | Finding |
|---|---|
| `effective-table.ts` (the activation's list) | sound: `state`, `required`, `policy`, `reason`, `artifactId` and `packId` are required by the contract and were there in all 445 items |
| `activation.page.ts` | sound: revision and fingerprint of the list are always answered |
| `artifact.page.ts` (an artefact in its pack) | sound: reads `kind`, `id` and `packId`, always answered |
| `activation.state.ts`, `EffectiveArtifactState.body` | sound: uses `packId` of the answer and the ids of the address |

## Found nearby, another cause, not repaired

1. The list links an `anti_pattern` (145 of 445 items) to a page Charter refuses with 404 `kind_not_found`. Charter gives such an item no link.
2. The body of an agent profile or a skill under an activation is the whole effective read, not an envelope with one body member. `ArtifactBody` then shows every member as content, the standing a second time included, and `effectiveBody` is typed as an envelope although the answer has `artifactId` instead of `id`. Nothing shown is untrue.
3. A mission type's and an agent profile's page read the same address twice, once for the standing and once for the body.
