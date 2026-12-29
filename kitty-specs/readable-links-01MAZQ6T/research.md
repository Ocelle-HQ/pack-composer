# Research: Only readable items are links

Measured on 2026-12-29 against `service-v0.1.0-rc.10` (contract `0.2.0-rc.10`), the released jar, with the 19 packs of Open Packs `v0.4.0` placed in its configuration root.

## R1 The fault is real on the current main (8d72e3f)

For each item of an activation, the item's `_links` was compared with the read its page makes.

| Activation | Items | With `effective-artifact` | Without | Read of those with | Read of those without |
|---|---|---|---|---|---|
| `general-purpose` | 445 | 300 | 145 (all `anti_pattern`) | 300 times 200 | 145 times `404 kind_not_found` |
| all 19 packs | 715 | 439 | 276 (271 `anti_pattern`, 5 `step_enhancement`) | 439 times 200 | 276 times `404 kind_not_found` |

An item without the link has no `_links` at all. The contract says so too: `EffectiveArtifact.yaml` serves both links "only for a kind the pack-scoped artifact routes serve", "absent for any other kind, so a client follows the link when it is there and never builds the path".

`effective-table.ts` builds a link for every item and never looks at `_links`. `charter.models.ts` already declares `_links` on `EffectiveArtifact`; the brief expected it to be missing.

**Decision**: the name is a link when the item carries `effective-artifact`. **Not chosen**: `artifact` (the read in the pack: the page shown is the one under the activation); following Charter's address (C-002: Pack Composer's page has its own); the kinds of `/offering/kinds` (a second answer, where the item's own says it).

## R2 Selecting and excluding an anti-pattern

`PUT` and `DELETE` on `selections/anti_pattern/anemic-domain-model` and on `exclusions/...` all answer 200 with the change applied. They do not depend on the link.

## R3 The other places that could have the fault

| Place | Finding | Outcome |
|---|---|---|
| A pack's artefact list, `artifact-table.ts` | Builds a link for every item without looking, but no link is dead: Charter lists only kinds it serves. 163 of 163 items of `foundation` and 24 of 24 of `architecture` carry `self` and can be read. The contract makes `_links` required there, "the link to read it whole". | no fault; not changed |
| References, `reference-list.ts` | Shows text only, no link. | no fault |
| Tensions and findings, `governance-reports.ts` | Shown by the structured-value renderer, which makes no links and leaves `_links` out. | no fault |
| Skipped report | The same. | no fault |
| What a write changed, `write-outcome.ts` | Text only. | no fault |
| The page of an artefact under an activation | Its pack link is only reached for readable items. The page belongs to another mission. | not touched |

## R4 The Kind filters

Each kind the filters offer was chosen once. The pack page offers the rows with `artifact: true`, the activation page those with `activatable: true`; both send the row's `kind`.

| Kind | `artifacts` link in its row | Pack page | Activation page |
|---|---|---|---|
| directive, tactic, styleguide, toolguide, paradigm, procedure, agent_profile, skill, mission_type, routing_catalog | yes | 200 | 200 |
| asset | yes | 200 | not offered |
| anti_pattern, step_enhancement | **no** | **400** | 200 |
| template, guard, lifecycle | **no** | **400** | not offered |
| glossary_context | yes | **400** | **400** |

- **Same cause, repaired here (FR-004)**: on the pack page, the five kinds without the link. `KindRow.yaml`: "a kind no list serves has no link".
- **No fault**: on the activation page, `anti_pattern` and `step_enhancement` are accepted. There the link says nothing, because it is the link of a pack's list.
- **Another cause, reported**: `glossary_context` has the link. The filters send the row's `kind`, while Charter's filter takes the row's `artifactKind`, here `glossary`. It is the only row where the two differ.

## R5 The fixtures differ from Charter

The items and kinds have no `_links`; `lifecycle` says `artifact: false`, Charter says true; no kind without a list and no item without a link is there. A page that ignores `_links` therefore passes every test.
