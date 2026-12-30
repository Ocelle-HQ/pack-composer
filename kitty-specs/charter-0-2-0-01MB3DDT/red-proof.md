# Red proof

Each test was run on the unfixed code of its commit, or, for a guard, on the repaired code with one break. The messages are copied from the runs; `…` is the runner's own shortening. Where it hides the difference, that follows after the arrow (`+` received too much, `-` missing).

At each of the four commits the whole web suite and the build pass, without a budget warning: 114, 115, 129 and 131 tests. The base has 101. With the two commits of WP02 it is 133 and 135. On the branch that is handed over, where the points of the reviews are folded into the commits they belong to and the lifecycle comes last, it is 114, 115, 131, 133 and 135. The 20 host tests pass at the end.

## 1. How an item stands: `data-access/effective-standing.spec.ts`, `pages/item-page.spec.ts`

Unfixed: `charter-http.adapter.ts` as it was. 10 failed, 3 passed.

| Test | Message |
|---|---|
| is read where Charter answers it for every kind with a state, in one request | `expected { kind: 'refused', …(2) } to deeply equal { kind: 'ok', status: 200, …(2) }` → `+ "title": "Not Found"` |
| is read at the item's own address when Charter has no other | `expected [ Array(1) ] to deeply equal [ …(2) ]` → `- "…/directive/DIRECTIVE_010/meta"` |
| names what is missing, and asks nothing else, when there is no such item or activation | `expected { kind: 'refused', …(2) } to deeply equal { kind: 'refused', status: 404, …(1) }` → `- "code": "artifact_not_found"` |
| names the kind when Charter reads it in neither place | the same → `- "code": "kind_not_found"` |
| is not looked for elsewhere when Charter refuses for another reason | the same → `- "code": "scope_missing"`, `+ "title": "Not Found"` |
| is unavailable, not missing, when a read goes unanswered | `expected { kind: 'refused', …(2) } to match object { kind: 'unavailable', …(1) }` |
| is asked for under the encoded names, at both addresses | `expected [ Array(1) ] to have a length of 2 but got 1` |
| page: says how a directive stands and shows its text from the pack | `expected {} to match object { State: 'active', …(4) }` |
| page: says how a mission type stands and shows it as it is in force | `expected { State: '', Reason: '—', …(5) } to match object { State: 'active', …(4) }` |
| page: still says how a directive stands when its text may not be read | `expected {} to match object { State: 'active', …(4) }` |

The second and the seventh are red only because the unfixed code asks once; what they guard is proved below with the guards.

| Guard | Break | Message |
|---|---|---|
| is read at the item's own address for a kind that has no state | `kind_not_found` is no longer taken for "not served" | `expected { kind: 'refused', …(2) } to match object { kind: 'ok', data: { …(8) } }` |
| is read at the item's own address when Charter has no other; page: says the same when Charter answers it at the own address of the directive | a `404` without a code is no longer taken for "not served" | `expected { kind: 'refused', …(2) } to deeply equal { kind: 'ok', status: 200, …(2) }`; page: `expected {} to match object { State: 'active', …(4) }` |
| gives back what the item's own address says of it | the first refusal wins whenever both refuse | `… to deeply equal { kind: 'refused', status: 404, …(1) }` → `- "detail": "The service serves no artifact kind anti_pattern."` |
| names the kind when Charter reads it in neither place | the second answer always wins | the same → `- "code": "kind_not_found"` |
| is unavailable, not missing, when a read goes unanswered (second read) | the first refusal wins when the second read goes unanswered | `… to match object { kind: 'unavailable', …(1) }` |
| the same, and gives back what the item's own address says of it | anything without a code is taken for "not served" | `expected [ …(2) ] to have a length of 1 but got 2`; `- "detail": "The id is not a valid asset id."` |
| names what is missing, and asks nothing else, … | every `404` is asked a second time | `expected [ …(2) ] to have a length of 1 but got 2` |
| is asked for under the encoded names, at both addresses | the id is not encoded | `expected { kind: 'unavailable', …(3) } to match object { kind: 'ok' }` |

## 2. The links of the list: `organisms/effective-table.spec.ts`

Unfixed: `effective-table.ts` as the commit before left it, with the stand-in already answering the links of 0.2.0.

The constant of this spec and its last test stated the old contract: they named `effective-artifact` as the one link that makes a name a link. They now give a directive the links Charter 0.2.0 gives it, and count an item as readable when it links `meta` or `effective-artifact`.

| Test | Message |
|---|---|
| is underlined at rest when it is a link, and only then | `expected "font-mono text-sm" to contain "underline"` |
| leads to Pack Composer's own page, not to Charter's address | `expected { text: 'foundation', …(1) } to deeply equal { text: 'DIRECTIVE_001', …(1) }` |
| links exactly the items whose answer carries the link to read them (page, stand-in) | `expected [ 'generic-agent' ] to deeply equal [ 'DIRECTIVE_001', 'generic-agent' ]` |

| Guard | Break | Message |
|---|---|---|
| is a link when Charter links the read of the item instead of how it stands (new) | only `meta` makes a link | `expected { text: 'foundation', …(1) } to deeply equal { text: 'DIRECTIVE_001', …(1) }` |
| is a link for an anti-pattern too, once Charter gives it the link | the same | `expected { text: 'architecture', …(1) } to deeply equal { text: 'anemic-domain-model', …(1) }` |
| is plain text when the links hold only the read in the pack | any `_links` make a link | `expected [ …(2) ] to deeply equal [ { text: 'foundation', …(1) } ]` |

## 3. The body: `organisms/artifact-body.spec.ts`, `pages/item-page.spec.ts`

Unfixed: `artifact-body.ts` and `artifact.page.ts` as the commit before left them.

| Test | Message |
|---|---|
| of the kind directive / mission_type is the same whether or not Charter calls the answer complete | `expected '<!--container--><section aria-labelle…' to be …`; for the mission type `… to be '<app-mission-type-definition class="f…'` |
| stands under the name of its kind, and a mission type has its steps laid out | `expected [ 'Content' ] to deeply equal [ 'Directive' ]` |
| comes first, and what the kind does not name follows it | `expected [ 'Content', 'Governance it links to' ] to deeply equal [ 'Agent profile', …(2) ]` |
| does not say again what the page's header says | `expected 'ContentActivation idprojectRevisionsh…' not to contain 'sha256:3f1b'` |
| of the kind directive / mission_type keeps its heading, layout and title beside a member nobody knows | `expected [ 'Content' ] to deeply equal [ 'Content', …(1) ]` → `- "Also in Charter's answer"` |
| is preceded by the word when Charter calls the answer other than complete, and the rest is shown | `expected 'ContentCompletenesspartialDirectiveId…' to be 'Charter calls this answer partial, no…'` |
| says a word for completeness that nobody knows as Charter's, and keeps the layout | `expected 'ContentCompletenessabridgedMission ty…' to contain 'Charter calls this answer abridged, n…'` |
| page: lays out the steps of a mission type, and shows a directive under its own heading | `expected [] to deeply equal [ '1questionAsk the question', …(1) ]` |
| is followed by nothing when the rest of the answer is empty (red on the first version of this commit) | `expected [ 'Agent profile', …(2) ] to deeply equal [ 'Agent profile', …(1) ]` |
| is followed by a member of the name of a standing when the answer is no standing, as in a pack (the same) | `expected [ 'Directive' ] to deeply equal [ 'Directive', …(1) ]` |

| Guard | Break | Message |
|---|---|---|
| has no word on completeness when Charter says none | an absent member is spoken of | `expected 'Charter calls this answer unnamed, no…' not to contain 'complete'` |
| is the whole answer when it has no member of the name of its kind | nothing is shown then | `expected [] to deeply equal [ 'Content' ]` |
| does not say again what the page's header says | the standing is shown beside the body | `expected 'Agent profileProfile idjava-jennyName…' not to contain 'sha256:3f1b'` |
| … keeps its … title beside a member nobody knows | the title is that of the first member with one | `expected 'Not the title of the item' to be 'Guard the gate'`, `… to be 'Research'` |

## 4. The version: `pages/connection-version.spec.ts`, `src/app/app.spec.ts`

Unfixed: the constant names 0.2.0-rc.10.

| Test | Message |
|---|---|
| is the one this interface expects with Charter 0.2.0, which names no worktree | `expected '0.2.0this interface was written for 0…' to match /^0\.2\.0 ?as this interface expects$/` |
| is compared with the one this interface was written for when Charter is another, and its worktree is shown | `expected '0.2.0-rc.10as this interface expects' to match /^0\.2\.0-rc\.10 ?this interface was w…/` |

`app.spec.ts` stated the old version: "renders the shell with its navigation and the connection page" expects the header to name the version the stand-in answers. The stand-in now answers as 0.2.0, so the test names that. Before the change: `expected ' Pack Composer ConnectionOfferingActi…' to contain 'Charter 0.2.0-rc.10'`.

Three other places name rc.10 in a value of their own and need no change: `charter-http.adapter.spec.ts` and two lines of `host/test/host.test.mjs`. They prove that the version is passed on, whatever it is.

## 5. The lifecycle (WP02): `organisms/artifact-body.spec.ts`

Unfixed: `artifact-body.ts` and `mission-type-definition.ts` as WP01 left them. The test data has the members and values that the contract's scenario `effective-mission-type-definition` at v0.2.0 gives.

| Test | Message |
|---|---|
| has the lifecycle a mission type references laid out once, below its steps | `expected [ …(2) ] to deeply equal [ …(3) ]` → `- "Lifecycle"` |

| Guard | Break | Message |
|---|---|---|
| says that Charter names no lifecycle when a mission type references none | the section is always there | `expected [ …(3) ] to not include 'Lifecycle'` |

## 6. What the review of WP01 found unheld (WP02)

The code was right, so each is proved by a break.

| Test | Break | Message |
|---|---|---|
| renders the shell with its navigation and the connection page (`app.spec.ts`) | the stand-in answers `0.2.0-rc.10` as its contract version | `expected ' Pack Composer ConnectionOfferingActi…' to match /Charter 0\.2\.0(?![-.\d])/` |
| page in its pack: has the title and the body of the kind that was asked for from the stand-in, … (`item-page.spec.ts`) | the stand-in's body is `directive` for every kind | `expected 'generic-agent' to be 'Architectural Integrity'` |
| the same | the stand-in leaves `completeness` out | `expected { kind: 'ok', data: { …(4) }, …(2) } to match object { data: { completeness: 'complete' } }` |
| gives the page its title, or its name where the kind has no title (`artifact-body.spec.ts`) | the title is never taken from `name` | `expected null to be 'Java Jenny'` |
