# Red proof

`web-ui/src/app/features/charter/pages/effective-artifact.page.spec.ts` was written before the fix and run on the code
without it: 9 tests failed, 3 passed. The landing review added a fourth guard, and the landing pass on the
open pull request a tenth red test and a fifth guard. So the final file has 15 tests: 10 fail on the unfixed code and 5
pass, and all 15 pass with the fix. Messages are shortened with "…".

## Red on the unfixed code

| Test | Message seen |
|---|---|
| Mission type: no row but the pack | expected [ [ 'State', '' ], …(6) ] to deeply equal [ [ 'From pack', 'foundation' ] ] |
| Mission type: no badge | expected …(1) to have a length of +0 but got 1 |
| Mission type: the link leads to it in its pack | expected '/packs/foundation/mission_type/undefi…' to be '/packs/foundation/mission_type/softwa…' |
| Mission type: the activation above the heading | expected 'mission_type under' to be 'mission_type under my-project' |
| Mission type without a title: headed by the id of the address | expected '' to be 'software-dev' |
| Asset: what Charter does not answer is left out | expected [ [ 'State', '' ], …(6) ] to deeply equal [ [ 'From pack', 'writing' ], …(3) ] |
| A partial answer: the page goes by what is there | expected [ [ 'State', 'active' ], …(6) ] to deeply equal [ [ 'State', 'active' ], …(3) ] |
| `required: null`: no row (added by the landing pass; it also failed on the page as first repaired) | expected [ [ 'State', 'active' ], …(6) ] to deeply equal [ [ 'State', 'active' ], …(1) ] |
| Fixture port: the mission type as Charter answers it | expected [] to deeply equal [ [ 'From pack', 'foundation' ] ] |
| Fixture port: a mission type no pack holds is refused | expected '…' to contain '404 mission_type_not_found' |

## Guards, green before and after, each red on a break of the fixed code

| Test | Break | Message seen |
|---|---|---|
| Everything Charter answers for a directive, and "no" | "Required" only when it is true | expected [ [ 'State', 'active' ], …(6) ] to deeply equal [ [ 'State', 'active' ], …(7) ] |
| the same | the link without the kind | expected '/packs/foundation/DIRECTIVE_001' to be '/packs/foundation/directive/DIRECTIVE…' |
| Asset: the link leads into the pack Charter names (checked after the rows) | the pack fixed to `foundation` | expected '/packs/foundation/asset/structural-lint' to be '/packs/writing/asset/structural-lint' |
| "yes" when required, and no enforcement | "yes" and "no" swapped | expected [ [ 'State', 'active' ], …(6) ] to deeply equal [ [ 'State', 'active' ], …(6) ] |
| the same | Enforcement always shown | expected [ [ 'State', 'active' ], …(7) ] to deeply equal [ [ 'State', 'active' ], …(6) ] |
| Headed by its title, with its steps | the heading ignores the title | expected 'software-dev' to be 'Software Development' |
| the same | the steps are not laid out | the list of steps is not there |
| The answer for one artefact is never paired with the address of another (added by the landing review) | the previous answer shown while the next one is read | expected <header …(1)>…(3)</header> to be null |
| The artefact and its body are asked for under the activation of the address (added by the landing pass) | the read of the artefact sends `other` as the activation | expected [ { …(2) }, …(1) ] to deeply equal [ { …(2) }, …(1) ] |
| the same | the read of the body sends `other` as the activation | the same message |

## Each row by itself

Showing one row always again, in the fixed page, fails this many of the 12 tests there were then: State 4, Reason (with its dash) 4,
Required 3, Policy 3, Enforcement 5, Revision 2, Governance fingerprint 3.

## What the compiler says

The old template with the new types does not build:

- TS2339, `activationId` does not exist on `EffectiveArtifactDetail` (line 26)
- TS2339, `artifactId` does not exist on `EffectiveArtifactDetail` (lines 27 and 34)
- TS2322, the badge's label may be undefined (line 30)

It says nothing of "Required: no", the dashes, and the empty revision and fingerprint. Only the tests hold those.

## Suites

92 web UI tests pass (77 before, unedited, and 15 new), 20 host tests pass, and the production build passes without a
budget warning.
