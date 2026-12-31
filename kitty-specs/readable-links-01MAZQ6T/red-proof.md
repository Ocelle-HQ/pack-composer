# Red proof of WP01

Each test was run on the unfixed code, or, for a guard, on the repaired code with one break. The messages are copied from the runs; `…` is the runner's own shortening. Where the message shortens the difference, it follows after the arrow (`+` received too much, `-` missing).

## Items of an activation: `organisms/effective-table.spec.ts`

Unfixed: `effective-table.ts` as it was, with the fixture port already changed. 5 failed, 6 passed.

| Test | Message |
|---|---|
| is plain text when Charter gives the item no links | `expected [ { …(2) }, …(1) ] to deeply equal [ { text: 'architecture', …(1) } ]` → `+ "href": "/activations/my-project/anti_pattern/anemic-domain-model"` |
| is plain text when the links hold only the read in the pack | `expected [ …(2) ] to deeply equal [ { text: 'foundation', …(1) } ]` → `+ "href": "/activations/my-project/directive/DIRECTIVE_001"` |
| has nothing of a control when it is no link | `expected [ 'href' ] to deeply equal []` |
| is underlined at rest when it is a link, and only then | `expected "font-mono text-sm underline-offset-4 hover:underline" to contain "underline"` |
| links exactly the items whose answer carries the link to read them (page, fixture port) | `expected [ 'DIRECTIVE_001', …(2) ] to deeply equal [ 'DIRECTIVE_001', 'generic-agent' ]` → `+ "anemic-domain-model"` |

The second half of "nothing of a control", with `hover:underline` put on the plain name: `expected "font-mono text-sm hover:underline" not to contain "hover:underline"`.

Guards, green on the unfixed code:

| Guard | Break | Message |
|---|---|---|
| leads to Pack Composer's own page, not to Charter's address | the link takes Charter's `href` | `- "href": "/activations/my-project/directive/DIRECTIVE_001"`, `+ "href": "/api/v1/activations/my-project/artifacts/directive/DIRECTIVE_001"` |
| is a link for an anti-pattern too, once Charter gives it the link | the condition also asks that the kind is not `anti_pattern` | `expected { text: 'architecture', …(1) } to deeply equal { text: 'anemic-domain-model', …(1) }` |
| Select, Unselect, Exclude, Reactivate send their intention with the kind and the id (4 tests) | each button sends the kind `directive` | `expected [ { type: 'select', …(2) } ] to deeply equal [ { type: 'select', …(2) } ]` → `- "kind": "anti_pattern"`, `+ "kind": "directive"`; the same for the other three |
| the same 4 tests | the buttons are offered only for an item with links | `Cannot read properties of undefined (reading 'click')`: the button is not there |

## Kinds of a pack: `pages/pack-kinds.spec.ts`

Unfixed: `pack.state.ts` as it was, with the fixture port and the type `KindEntry` already changed; the spec reads `_links` and does not compile without the type. 4 failed, 1 passed.

| Test | Message |
|---|---|
| are those Charter lists in a pack, in Charter's order | `expected [ 'every kind', 'directive', …(15) ] to deeply equal [ 'every kind', 'directive', …(10) ]` → `+ "anti_pattern"`, `+ "template"`, `+ "guard"`, `+ "lifecycle"`, `+ "step_enhancement"` |
| follow the link in Charter's answer, not the name of the kind | `expected [ 'every kind', 'directive', …(15) ] to not include 'directive'` |
| leave out a kind whose row has no _links at all | `expected [ 'every kind', 'directive', …(1) ] to deeply equal [ 'every kind', 'directive' ]` → `+ "field_note"` |
| are the listed ones of the stand-in's answer too (fixture port) | `expected [ 'every kind', 'directive', …(4) ] to deeply equal [ 'every kind', 'directive', …(2) ]` → `+ "anti_pattern"`, `+ "lifecycle"` |

| Guard | Break | Message |
|---|---|---|
| are all that can be activated, also those no pack lists (activation) | the activation's filter asks for the link too | `expected [ 'every kind', 'directive', …(9) ] to deeply equal [ 'every kind', 'directive', …(11) ]` → `- "anti_pattern"`, `- "step_enhancement"` |

"Leave out a kind whose row has no _links at all" was added in the second landing pass. It alone fails, with the same message, when the condition takes a row without `_links` for one with a list: `k.artifact && (!k._links || k._links['artifacts'])`. The contract requires `_links` on a row; the test guards the type, where it is optional.

## The word of the filters: `pages/kind-filter-word.spec.ts`

Unfixed: both states as the commit before left them. 6 failed, 2 passed. Each message came once for the pack's page and once for the activation's.

| Test | Message |
|---|---|
| is the one Charter's lists take for a glossary | `expected [ 'every kind', 'glossary_context' ] to deeply equal [ 'every kind', 'glossary' ]` |
| is what Charter is asked for when the glossary is chosen | `expected 'glossary_context' to be 'glossary'` |
| comes from Charter's answer for any kind | `expected [ 'every kind', 'field_note' ] to deeply equal [ 'every kind', 'note' ]` |

The last one fails with the same message when both states translate only the one name `glossary_context`.

| Guard | Break | Message |
|---|---|---|
| is the kind's own when Charter names no other | no fallback to `kind` | `expected [ 'every kind', '' ] to deeply equal [ 'every kind', 'directive' ]` |

## Whole suites

| State | Web UI tests | Build |
|---|---|---|
| before | 77 passed | not run |
| first commit, items | 88 passed | passes, no warning |
| second commit, kinds of a pack | 93 passed | passes, no warning |
| third commit, word of the filters | 101 passed | passes, no warning |
| third commit reverted, in a separate clone | 93 passed | passes, no warning |

Host tests at the end: 20 passed.

Of the 101 tests 24 are new: 15 failed on the unfixed code and 9 are guards.
