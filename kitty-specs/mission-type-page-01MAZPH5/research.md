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

`EffectiveArtifact` and `EffectiveArtifactDetail` declare `artifactId`, `state`, `activationId`, `revision` and `governanceFingerprint` as always there. `required`, `reason` and `policy` are optional already: "Required: no" comes only from the template, which turns "not there" into "no", and no type would catch it. It needs a test of its own. The fixture port has no mission type under an activation at all: it refuses the read.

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
3. `mission-type-definition.ts` reads the member `lifecycle`, but Charter names it `workPackageLifecycle`. A mission type with one would get the sentence "Charter's answer names no lifecycle for this mission type", which would be untrue, also on the page of the pack. No mission type of Open Packs `v0.4.0` has one, so nothing untrue is shown today. The cause is a wrong name, and an open branch tests the present one.
4. A mission type's and an agent profile's page read the same address twice, once for the standing and once for the body.
5. `offering-table.ts` shows a dash for a pack's level that Charter did not answer. A dash reads as "none", and Charter leaves the level out when the pack declares none, so it is not untrue. `activation-table.ts` would show an empty cell for a revision Charter did not answer.

## Review of the spec and the plan

| Finding | Outcome |
|---|---|
| The mission type's lifecycle is read under a wrong name | listed above, not repaired |
| The type should leave out `activationId` too: the compiler then catches it | done |
| "The only row" is true of the header, not of the body | spec corrected |
| The test with a partial answer uses one no kind gives | kept, and the test says so |
| The compiler does not notice extra or misspelled members in a fixture | accepted; the tests compare whole lists of rows |

## Review of the tasks

| Finding | Outcome |
|---|---|
| The obvious name for the fixture, `missionType`, exists on an open branch; the merge is clean and the merged tree does not compile | name fixed in the task: `effectiveMissionType` |
| A repair that goes by kind and keeps the dashes would pass | test with a partial answer of a directive added |
| "No text holds undefined" passes on the unfixed code | dropped; the link and the heading are tested themselves |
| Rows read from the whole page would include the body's | limited to the header |
| Several faults in one test: only the first is seen failing | one test for each; what works already is listed as a guard |
| The spec file would not compile on the unfixed types | the answers are constants of the spec file, typed `unknown` |
| No test for the refusal of an unknown mission type | added |
| The compiler sees less than the plan said | plan corrected |
| The documentation's bullet had no content | written into the task |

## Review of the work package

Rejected once, for the documentation only.

| Finding | Outcome |
|---|---|
| The new rule in the documentation claimed all pages, but the offering table shows a dash | limited to this page; the dash is listed above |
| A fixed pack in the link passed all tests | the asset's link, into another pack, is tested |
| Two comments were slightly untrue | corrected |
| "Required" by a list of kinds passes | accepted: the same result for every kind of today's contract |
