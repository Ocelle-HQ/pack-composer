# Red proof

Each test was written before the fix and run on the code without it. "Unfixed" means the code before that commit, with
only the new tests in place. A guard already passes there; for a guard, "red on" names the break that was made in the
fixed code to see it fail. Messages are shortened with "…".

## #31, `web-ui/src/app/features/charter/pages/state-filter.spec.ts`

On the unfixed code 6 tests fail and 2 pass.

| Test | Red on | Message seen |
|---|---|---|
| The filter shows the state the list asks for, and leads back, after a change, after a new read whose summary leaves the state out, after a refused summary and after one that never comes (4 tests) | unfixed | expected 'every state' to be 'inactive' |
| A state Charter names again is offered once, at Charter's place | unfixed | expected [ 'every state', 'active' ] to deeply equal [ 'every state', 'active', 'inactive' ] |
| The chosen state stays when another activation is opened, while its summary is read and after | unfixed | expected 'every state' to be 'inactive' |
| guard: a state Charter no longer names goes once another is chosen | break: every state ever seen stays offered | expected [ 'every state', 'active', 'inactive' ] to deeply equal [ 'every state', 'active' ] |
| guard: a state Charter counts as 0 is offered once | break: a count of 0 taken for a missing state | expected [ 'every state', 'active', …(2) ] to deeply equal [ 'every state', 'active', 'inactive' ] |

The four tests of the first row stop at the filter's value on the unfixed code, before the way back is tried: both have
one cause. The way back was proved by two breaks of the fixed code:

| Break | Message seen |
|---|---|
| no "every state" in the filter | expected [ 'active', 'inactive' ] to include 'every state' |
| every state ever seen stays offered | expected [ 'every state', 'active', 'inactive' ] to not include 'inactive' |

Keeping nothing while a summary loads fails the test with another activation: expected 'every state' to be 'inactive'.

## #32, `host/test/page-addresses.test.mjs`

On the unfixed code 14 tests fail and 5 pass.

| Test | Red on | Message seen |
|---|---|---|
| The page is answered at each of 14 addresses: a pack, an activation and an artefact of either, with a dot, ending like a file name, with a slash at the end, with a query, and with `@`, `:`, two dots at the front or an encoded dot in the id | unfixed | 404 !== 200 |
| the same, the address with a query that holds an encoded slash | break: the query not cut off | 404 !== 200 |
| guard: a file is served as itself | break: the page before the lookup | 404 !== 200 |
| guard: a missing file is never the page | break: always the page | /main-OLD456.js 200 !== 404 |
| the same | break: extension read before decoding | /main-OLD456%2ejs 200 !== 404 |
| guard: a file name where no page is | break: everything below `packs` and `activations` | /packs/a/b.js 200 !== 404 |
| the same | break: first part without a boundary | /packsnope/a.js 200 !== 404 |
| guard: paths stay strict | break: encoded separators let through | /packs/a%2Fb.js 200 !== 404 |
| the same | break: only capitals known | /packs/a%2fb.js 200 !== 404 |
| the same | break: shape tested on the decoded path | /packs/a%5Cb.js 200 !== 404 |
| the same | break: dot segments not refused | /packs/../main-ABC123.js 200 !== 400 |
| the same | break: the folder's boundary not checked | /packs/..%2F..%2Foutside.js 200 !== 404 |
| a backslash that climbs, added by the second opinion | the first version of the fix | /packs/a\..\nope.js 200 !== 404 |
| guard: an encoded slash without a dot keeps its answer | break: encoded separators refused up front | 404 !== 200 |

## Seen in Chromium

**#32**, the real host over a production build, with a stand-in for Charter. Each address was loaded and reloaded.

| Address | Before | After |
|---|---|---|
| `/activations/my.project`, `/activations/notes.js`, `/packs/my.pack`, `/packs/foundation/directive/a.b`, `/activations/my.project/directive/a.b` | 404 | 200, and the page shows its heading; no error in the console |
| `/assets/nope.js`, `/chunk-OLD.js`, `/media/nope.woff2` | 404 | 404 |

**#31**, the application with fixture answers, on the tree merged with the five open branches. `inactive` was chosen first.

| Step | Before: shown / asked | After: shown / asked |
|---|---|---|
| "Read again", the summary leaves it out | every state / inactive | inactive / inactive |
| "Read again", it is back in the first place | inactive / inactive | inactive / inactive |
| "Read again", it is back in the last place | inactive / inactive | inactive / inactive |
| "Read again", the summary is refused | every state / inactive | inactive / inactive |
| "every state" by the Home key | every state / inactive | every state / every state |
