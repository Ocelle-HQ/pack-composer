# Research: A long list keeps its rows

## Reproduced

`start()` in `state/paged-list.ts` reads the first page and puts it in place of all rows. `reload()` leads there, and every change of an activation calls it through `reloadAll()`. The orchestrator saw it in Chromium; the red proof shows it in tests.

"Read again" on a pack: the list of a pack is read again only from its own failed state, so there the loss shows after a failure. The repair is in the shared list and covers both.

## What Charter's contract allows

Read in the public contract of Charter (`contracts/`), for `GET /packs/{packId}/artifacts` and `GET /activations/{activationId}/artifacts`:

| Point | Contract | What follows |
|---|---|---|
| `pageSize` | 1 to 200, 50 by default; anything else is refused with `400`. "The service may apply a smaller maximum." | all rows up to 200 in one request; a shorter answer than asked for must be expected |
| `pageCursor` of an activation | bound to the state of the activation and its packs, and to the filters. After a change it is refused with `400` | the old cursors are of no use after a change: a re-read has to start at the first page |
| `pageCursor` of a pack | a position in the order of kind and id | the same way works |
| the cursor and the page size | a cursor does not name a page size | pages of different sizes can follow each other |

`pageSize` with `include=body` is limited to 50. These lists do not ask for bodies.

## What open branches hold

- `claude/explorer-fixes` changes the lines of `paged-list.ts` that say whether a list is empty, in `start()` and in `loadMore()`. Both are kept: the list is empty when no page read so far held a row and none follows.
- `claude/16-test-gaps` tests the list: a page asked for before a re-read is dropped; the first request names no cursor.
- `claude/5-graph-view` adds `pageSize` to the same query of the port, in the same words.
- `claude/mission-focus-while-changing` keeps the focus on the button in a row as long as the row stays. With this mission the row of a later page stays.
