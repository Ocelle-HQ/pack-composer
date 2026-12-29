# Research: Filter choices that Charter answers

Checked on upstream `main` at `8d72e3f` and on the parent, `claude/filter-and-dot-ids` at `4b4a608`, against a running Charter `0.1.0-rc.10` (contract `0.2.0-rc.10`) with six packs of Open Packs v0.4.0.

## The defects are real

| Bug | Observed | Cause |
|---|---|---|
| States | The unfiltered read answers the summary `active, inactive, excluded, required, locked, skipped`. `?state=` with the first three answers 200; with `required`, `locked` or `skipped` 400: "The query parameter state is "required", which is not one of active, inactive or excluded." | `stateChoices` in `activation.state.ts` offers every name of the summary |
| Kinds | When the read of `/offering/kinds` fails, or is not in yet, both Kind filters offer "every kind" alone and say nothing | `activatableKinds` and `artifactKinds` read `data?.kinds ?? []`; no page shows the view of the kinds |

No open branch repairs either.

## Where Charter names its states

| Source | Finding |
|---|---|
| The summary | Its six names do not say which are states. In the contract all six are required, so a Charter of this contract always answers the three states |
| Other reads (API root, activation, offering, info) | None lists them. The link to the list is a template with `state` and no values |
| `/api/v1/openapi.yaml` | Holds the enumeration, as 1.4 MB of YAML. `Accept: application/json` answers 406 |
| The detail of the 400 | Names them in a sentence for people |
| `contracts/charter/schemas/EffectiveArtifactState.yaml` | The enumeration: active, inactive, excluded |

## Where the open branches touch the same files

- `claude/readable-links`: `activatableKinds` and `artifactKinds`, one line each, and the type of a kind.
- `claude/explorer-fixes`: both pages, from the table on. `claude/5-graph-view`: the heading and the imports of the activation page, the heading of the pack page. `claude/15-axe-checks`: the heading of the pack page.
- `docs/architecture.md`: only the parent touches "A filter shows what the list asks for".

## Found nearby, not in this mission

- When the summary cannot be read, its counts go without a reason and the State filter offers no state. Reported before, by the mission of the parent.
