# Red proof

Each test was written before the fix and run on the code without it. "Unfixed" means the code before that commit, with
only the new tests in place. A guard already passes there; for a guard, "red on" names the break that was made in the
fixed code to see it fail. Messages are shortened with "…".

| Commit / issue | Test | Red on | Message seen |
|---|---|---|---|
| 1 / #24 | The archive is forgotten when the source is switched to Git repository, https archive or Charter's filesystem root, and back (3 tests) | unfixed | expected [ true, true ] to deeply equal [ false, false ] (Preview and Register offered) |
| 1 / #24 | A refused submission stays on screen when an earlier one is waiting for acceptance, in the middle of a status read, or between two reads (3 tests) | unfixed | expected { …(6) } to be { …(5) }: the earlier registration in place of the refusal |
| 1 / #24 | guard: the archive is kept when the source already chosen is chosen again | break: choosing any source clears the file | expected [ false, false ] to deeply equal [ true, true ] |
| 2 / #27 | opens the activation called `new` at `/activations/new` | unfixed | expected 'New activation' to be 'new' |
| 2 / #27 | opens the activation called `new` from the list | unfixed | expected 'New activation' to be 'new' |
| 2 / #27 | opens the activation called `new` once it is created | unfixed | expected 'New activation' to be 'new' |
| 2 / #27 | guard: opens the activation called `-` | break: create page at `activations/-` | expected 'New activation' to be '-' |
| 2 / #27 | guard: opens the activation called `-/new` | break: create page matched on the joined segments | expected 'New activation' to be '-/new' |
| 2 / #27 | guard: opens an artefact of the kind `new` under `-` | break: create page also takes what follows its path | expected [] to deeply equal [ [ '-', 'new', 'DIRECTIVE_001' ] ] |
| 2 / #27 | guard: opens the create page from the list | break: old link | expected 'new' to be 'New activation' |
| 2 / #27 | guard: opens the create page from a finished registration | break: old link | expected 'new' to be 'New activation' |
| 3 / #28 | state: a first page without items that names a next one, under `page` and `pageInfo` (2 tests) | unfixed | expected { status: 'empty', … } to match object { status: 'ready', data: [] } |
| 3 / #28 | state: a later page holds items | unfixed | expected { status: 'empty', … } to match object { status: 'ready', data: [ 'a1' ] } |
| 3 / #28 | state: a later page is refused and can be asked for again | unfixed | expected 'empty' to be 'ready' |
| 3 / #28 | state: the list is read again | unfixed | expected { status: 'empty', … } to match object { status: 'ready', refreshing: true } |
| 3 / #28 | state: a next page without a cursor | unfixed | expected 'empty' to be 'ready' |
| 3 / #28 | pages: an empty first page with a next one (pack, activation) | unfixed | expected '…' not to contain 'This pack holds no artefacts.' / 'Charter lists no artefact for this ch…' |
| 3 / #28 | guard: only empty pages end as empty | break: later pages not judged | expected 'ready' to be 'empty' |
| 3 / #28 | guard: a list that holds items stays when its last page is empty (added after the review of the pull request) | break: only the last page judged, not all items so far | expected { status: 'empty', …(3) } to match object { status: 'ready', data: [ 'a1' ] } |
| 3 / #28 | guard: an empty first page without a next one is empty | break: first page never empty | expected 'ready' to be 'empty' |
| 3 / #28 | guard: each page is read only when asked for | break: reads on while there is no item | expected [ undefined, 'c1' ] to deeply equal [ undefined ] |
| 3 / #28 | guard: a list not to be called empty never is | break: option ignored | expected 'empty' to be 'ready' |
| 3 / #28 | guard, pages: empty without a next page (pack, activation) | break: first page never empty | expected '…' to contain 'This pack holds no artefacts.' / 'Charter lists no artefact for this ch…' |
| 4 / no issue | activations: two unreadable and none readable | unfixed | expected '…' not to contain 'Charter stores no activation yet.' |
| 4 / no issue | guard: a readable one beside two unreadable | break: table hidden when some are unreadable | expected '' to contain 'my-project' |
| 4 / no issue | guard: neither readable nor unreadable (2 tests) | break: never empty | expected '…' to contain 'Charter stores no activation yet.' |
| 4 / no issue | new activation: no pack and one refused closure | unfixed | expected '…' not to contain 'Charter holds no packs to build on ye…' |
| 4 / no issue | new activation: packs and one refused closure | unfixed | expected '…' to contain 'Charter refuses 1 pack closure' |
| 4 / no issue | guard: neither packs nor refused closures (2 tests) | break: never empty | expected '…' to contain 'Charter holds no packs to build on ye…' |

Edits that the first message above does not reach were undone one at a time in the fixed code:

| Commit | Edit undone | Message seen |
|---|---|---|
| 3 | sentence in place of the table, pack page and activation page | expected '…' to contain 'Charter has listed nothing so far, an…' |
| 4 | no table without rows | expected \<table …> to be null |
| 4 | no choice of packs without rows | expected \<app-pack-chooser …> to be null |
| 4 | refused closures shown | expected '…' to contain 'Charter refuses 1 pack closure' |
