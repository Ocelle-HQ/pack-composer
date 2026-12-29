# Research: A long list keeps its rows

## Reproduced

`start()` in `state/paged-list.ts` reads the first page and puts it in place of all rows. `reload()` leads there, and every change of an activation calls it through `reloadAll()`. The orchestrator saw it in Chromium; the red proof shows it in tests.

A pack: its list is read again only from the button of a failed first page. While it shows rows nothing reads it again, on the base and on every open branch, so a person cannot meet the bug there today. The repair is in the shared list and covers it.

## What Charter's contract allows

Read in the public contract of Charter (`contracts/`), for `GET /packs/{packId}/artifacts` and `GET /activations/{activationId}/artifacts`:

| Point | Contract | What follows |
|---|---|---|
| `pageSize` | 1 to 200, 50 by default; anything else is refused with `400`. "The service may apply a smaller maximum." | all rows up to 200 in one request; a shorter answer than asked for must be expected |
| `pageCursor` of an activation | bound to the state of the activation and its packs, and to the filters. After a change it is refused with `400` | the old cursors are of no use after a change: a re-read has to start at the first page |
| `pageCursor` of a pack | a position in the order of kind and id; refused for another kind | the same way works |
| the cursor and the page size | the contract calls a cursor opaque; in the service (`EffectiveCursor`, `ArtifactCursor`) it names no page size | pages of different sizes can follow each other |

`pageSize` with `include=body` is limited to 50. These lists do not ask for bodies.

## What open branches hold

- `claude/explorer-fixes` changes the lines of `paged-list.ts` that say whether a list is empty, in `start()` and in `loadMore()`. Both are kept: the list is empty when no page read so far held a row and none follows.
- `claude/16-test-gaps` tests the list: a page asked for before a re-read is dropped; the first request names no cursor.
- `claude/5-graph-view` adds `pageSize` to the same query of the port, in the same words.
- `claude/mission-focus-while-changing` keeps the focus on the button in a row as long as the row stays. With this mission the row of a later page stays.

## Review of the spec and the plan

Two fresh reviewers, one for behaviour, one for architecture, the contract and the open branches. Both: the design is sound, with these findings.

| Finding | Outcome |
|---|---|
| A later part that is refused can stay refused for good, because the cursor is bound to a state that is gone: the button would lead nowhere | after such a refusal the button reads the whole list again; a test |
| After a re-read in one request the list could count as one page, and the next change would bring the bug back | the plan says how it counts; tests with two changes, and with a change during a re-read |
| What the button asks for was open | a page of Charter's own size; tested |
| The claim about packs was wrong; a page size for packs would never be sent | corrected; only the activation names a size |
| "100%" did not fit the assumption about new rows | the exception is named |
| Rows of a pack can come from two states of the pack | the criterion speaks of before and after the re-read |
| The Charter Check named PC-004, which is about writes | PC-007 and PC-001 instead |
| A re-read of several parts goes on after the page is left | accepted: at most the parts of one list, read only |
| When merged with `claude/explorer-fixes`, its rule "each further page is read only when the person asks for it" needs a word | noted for the merge |

## Review of the tasks

A fresh reviewer, with a prototype of the change. The design is sound; changes requested, all made.

| Finding | Outcome |
|---|---|
| After a refusal half-way, the press took the button and the reason away, and the focus ended after the list | both stay, and the focus goes to the first new row; a test on the page |
| A part that is unavailable first and refused then still had a button that led nowhere | it reads the whole list again too; a test |
| No test noticed when another choice kept the count of rows | tested |
| The comment on the largest page was not true | corrected |

## First review of WP01

Rejected for one reason, a rule that was narrowed while the review was under way.

| Finding | Outcome |
|---|---|
| The button started over after every refusal; when the refusal lasted, the rows were gone | it starts over only after a `400` without a code; three tests with other refusals, twice in a row |
| A `400` without a body counts as one without a code | accepted: nothing in it says that the cursor is still good |
| "In pages as large as Charter allows" is not true of a pack's list | corrected |
| No test noticed when an ordinary refusal after a complete re-read started over | tested |
| The length was also written down at the end of a re-read, without a need | removed |
