# Research: Load more after a change

## Reproduced

On `claude/focus-after-retry`, in Chromium, with the built page, the real host and a stand-in for Charter that binds each place to the revision, as the contract says. 75 artefacts, 30 to a page; the activation is changed after the first page.

| Step | Rows | Below the list | Asked of Charter |
|---|---|---|---|
| opened | 30 | "Load more" | |
| "Load more", pressed three times | 30 | "Bad Request", 400, and "Load more", each time | the same place three times |
| "Read again" at the top | 30, all new | "Load more" | the start |
| "Load more" | 60 | "Load more" | the new place |

Charter's own explanation, shown in the refusal, ends with "read the first page again". The button below it does something else, and no button there does that.

## What Charter says

`contracts/charter/paths/activations_activationId_artifacts.yaml` in the repository of Charter, at `c76f68e`:

- A place binds the activation's revision, the packs of its closure, and the filters. Presented after one of them changed it is "a 400 Problem without a code, as is a malformed one or a pageSize out of range".
- `Problem.yaml`, on `detail`: "It is for a person to read; a client branches on the status, never on the detail."
- `packs_packId_artifacts.yaml`: the places of a pack's list are not bound to a change. A 400 without a code is a malformed place, or one for another kind.

## Who shows a list by pages

`pagedList()` in `state/paged-list.ts`, on the pages of an activation and of a pack, each with `app-later-page` below it. Nobody else sends a place on this base. `claude/5-graph-view` reads the titles of directives page by page within one read of its own (`state/relations.state.ts`); it keeps no place, so it is out of scope.

## Which tests use a 400 without a code

They use it as an example of any refusal, and expect that the same place is sent again.

| Branch | Test | Cases |
|---|---|---|
| `claude/focus-after-retry` | `pages/later-page.spec.ts`: "has one button, not two, when Charter refuses" | 2 |
| the same | the same: "keeps the reason and the focus on the button while it is read, when Charter refuses" | 2 |
| the same | `state/paged-list-again.spec.ts`: "keeps why it was refused, marked as refreshing, until the answer is in" | 1 |
| `claude/16-test-gaps` | `state/paged-list.spec.ts`: "keeps the rows when a later page is refused, and reads that page again on request" | 1 |
| the same | `pages/load-more.spec.ts`: "keeps the rows when Charter refuses, and reads the same page again" | 2 |
| `claude/explorer-fixes` | `state/paged-list-empty.spec.ts`: "is not said when a later page is refused, and that page can be asked for again" | 1 |

Each keeps its assertions and gets a refusal that leaves the place as it was: a 500 with a code.

The tests of the two open pull requests cannot change here. A patch is needed as soon as its pull request and this change are both merged, and not before; it does no harm earlier, as the corrected tests pass without this change, too. It is applied from the root of the repository with `git apply`:

| Pull request from | Patch | Tests it corrects |
|---|---|---|
| #23, `claude/16-test-gaps` | `research/16-test-gaps.patch` | 3 |
| #29, `claude/explorer-fixes` | `research/explorer-fixes.patch` | 1 |

Each patch also applies to its own branch alone, and all tests pass there: 195 and 115. The corrected tests still prove what they were written for. On each branch the handling of a refused later page was broken in four ways, with the tests as they were and as corrected:

| Break | Of the 3 in #23 fail | Of the 1 in #29 fails |
|---|---|---|
| the refusal takes the rows away | 3 before, 3 after | none, before and after: its list has no rows |
| the refusal takes the button away | 3, 3 | 1, 1 |
| the refusal is not shown | 3, 3 | 1, 1 |
| the refusal says that there is nothing | 3, 3 | 1, 1 |

`claude/explorer-fixes` changes `paged-list.ts` where rows are added and where a list counts as empty, not where a refusal is kept.

With that branch, an empty list whose place is refused would say "Charter has listed nothing so far, and has more." above "Charter does not continue this list from here." Both are true.

## Review of the spec and the plan

Two fresh reviewers. The plan was then written for the code of `claude/mission-list-keeps-pages`, which came during the reviews.

| Finding | Outcome |
|---|---|
| One flag for "refused place" and "stopped half-way" would say "may have changed" after a fault of another kind | the sentence and the new start belong to the refused place only; half-way cases of both kinds are tested |
| While the list is read again nothing stands below it, although `docs/architecture.md` says that button and reason stay | they stay, by the way of the base; tested |
| Two methods to ask for more, one of which leaves the page around the list as it was | one method; the list tells its owner |
| The list of tests that change is not complete, and has no titles | completed |
| "Nobody else sends a place" is not true of `claude/5-graph-view` | corrected |
| The button reads more than the list | accepted, with the reason in the plan |
| The rows of a pack can be of two states, against "never mixed" | the rule speaks of activations; the rest is written down as not covered and reported |
| Charter is down for the new start: the rest of the page is lost, and "Try again" brings back only the list | the rest is read once the new rows are in; a scenario and a test |
| An unfinished choice of packs is lost | only when the stored packs changed; accepted, written down |
| A second refusal is not said aloud | the note gives way while the list is read; tested |
| The focus and what is said have no requirement | FR-001 and NFR-005 completed; the end of a reading is not said, written down |
| For a pack, "may have changed" points at the wrong reason | only the page of an activation says it |
| A note about a late write stays | not covered, reported |
| What the plan says of the page size is no longer true | corrected |

`pages/changed-row-stays.spec.ts` and `state/paged-list-keeps-rows.spec.ts` of the base use a 400 without a code for a re-read that stopped half-way. That still starts over; only the name of the button changes there.

## The base after its own review

The base then took the same rule: half-way, too, a list starts over only after a 400 without a code. Its `isCursorRefused()` takes the place of the function this mission had for it, and `inPart` goes as planned.

One of its tests changes: `state/paged-list-keeps-rows.spec.ts`, "shows what came when Charter no longer takes the cursor, says why, and then starts anew". Its last step expected that, outside of a re-read, a refused place is sent again. That is the fault this mission repairs, so the step now expects the start of the list.

## Review of WP01

Approved. The reviewer repeated the red run and broke the fix in 15 ways, each noticed by a test. In a run of random orders of presses, re-reads, filters, changes and outages, no refused place was sent again and no rows of two states were mixed. The findings are all low:

| Finding | Outcome |
|---|---|
| `docs/architecture.md` says of every list what is true of an activation's only | corrected |
| Another activation on the same page, chosen while the list starts over, is read once more than needed | first accepted, then repaired, see the landing pass |
| "Read again" at the top while the list starts over reads the rest of the page twice | the same |
| After an outage, "Try again" takes the focus to the section, not to the first added row | accepted: the way of every section, see "The focus is not lost" in `docs/architecture.md` |
