# Research: Filter choices that Charter answers

Checked on upstream `main` at `8d72e3f` and on the parent, `claude/filter-and-dot-ids` at `4b4a608`, against a running Charter `0.1.0-rc.10` (contract `0.2.0-rc.10`) with six packs of Open Packs v0.4.0.

## The defects are real

| Bug | Observed | Cause |
|---|---|---|
| #41 | The unfiltered read answers the summary `active, inactive, excluded, required, locked, skipped`. `?state=` with the first three answers 200; with `required`, `locked` or `skipped` 400: "The query parameter state is "required", which is not one of active, inactive or excluded." | `stateChoices` in `activation.state.ts` offers every name of the summary |
| #45 | When the read of `/offering/kinds` fails, or is not in yet, both Kind filters offer "every kind" alone and say nothing | `activatableKinds` and `artifactKinds` read `data?.kinds ?? []`; no page shows the view of the kinds |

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

## Review of the spec and the plan

Two reviewers, one for correctness and one for the interface. Each tried the plan on a copy, the second one in Chromium. Both approve with changes.

| Finding | Outcome |
|---|---|
| The shared frame says "nothing could be read" above rows that were read, and drops the reason when Charter gives no problem | the organism shows Charter's problem, or a line of its own with the reason |
| As one item of the row, the message moves the State filter down | the organism owns the row; the message goes below it |
| With a button for each failure, focus is lost when one turns into the other | one button |
| Focus could be moved when a write, not the button, brings the kinds | only after the button was pressed; tested. Since the second landing pass: only from the button |
| A second failure of the same kind is silent; "Reading Charter again…" is inserted with its text | a status line that stays and changes |
| The kinds are also read after writes | said in the plan and in `docs/architecture.md` |
| axe reports the order of headings in a refusal on this branch alone | judged on the merged tree |
| The source of the names, the behaviour of a reload in each state and the 85 tests are as the plan says | confirmed |

## Review of the tasks

| Finding | Outcome |
|---|---|
| No test chooses a kind, so a one-way binding or swapped names would pass | tested on both pages |
| "Only after the button was pressed" could mean for ever | a press counts until its own answer; tested. Since the second landing pass no press is remembered: the focus of the button decides |
| A disabled button would lose focus in a browser and not in jsdom | never disabled; tested |
| Guards and red tests were mixed; waiting for a pending read could time out; "another list" was unclear for a pack | said in the task |

## Review of the code

One reviewer, who did not write it: approved, with 25 breaks of the code tried.

| Finding | Outcome |
|---|---|
| "Read again" after an unavailable answer was not tested | tested; red with a break |
| The organism injected the document | taken from the filter's own element |
| The fallback from the problem's detail to the reason could not be reached | the reason alone, which the adapter already takes from the detail |
| The wording of the status line | "The kinds still could not be read." |
| Found in the trial merge: `claude/readable-links` offers a pack only the kinds with a link, and the kinds of the tests had none | the tests give them the links Charter gives |
