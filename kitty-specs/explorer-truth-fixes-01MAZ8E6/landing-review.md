# Landing review: explorer-truth-fixes

The last check before the clean branch is offered for a pull request. Commit ids
of the clean branch: `5702ee6` (#24), `4ab2c06` (#27), `3bddabf` (#28) and
`c1bdf2d` (what Charter could not read or refuses; no issue).

## Each commit alone

Run from a clean `npm ci`. The base has 77 web UI tests and 20 host tests.

| Commit | Web UI tests | Production build |
|---|---|---|
| `5702ee6` | 84 pass | passes, no budget warning |
| `4ab2c06` | 92 pass | passes, no budget warning |
| `3bddabf` | 106 pass | passes, no budget warning |
| `c1bdf2d` | 114 pass | passes, no budget warning |

All 20 host tests pass. Of the 37 new tests, 20 fail on the unfixed code on the
assertion they are about; 17 are guards, each proved by breaking the code it
guards. See `red-proof.md`.

## With the open changes (NFR-003)

Merged in this order, then tested as one tree:

| Branch | Commit |
|---|---|
| `claude/18-registration-display-next` | `9b37023` |
| `claude/15-axe-checks` | `c934666` |
| `claude/16-test-gaps` | `5c02087` |
| `claude/explorer-fixes` | `c1bdf2d` |

- This mission's product commits merge with 0 conflicts.
- The branches of #15 and #16 each conflict with the one of #18 in four files
  under `.kittify/`, none of them a product file. #18 carries the final Spec
  Kitty project files, the other two an earlier copy. The trial took the final
  files. The conflicts are there without this mission, and go when both carry
  the final files.
- One follow-up edit is needed in `web-ui/e2e/accessibility.spec.ts`, which
  exists only on the branch of #15: the entry `'activations/new'` becomes
  `'activations/-/new'`, and its `url` becomes `/activations/-/new`. Whoever
  merges second makes it.

| Suite on the merged tree | Result |
|---|---|
| Web UI | 307 pass |
| Host | 20 pass |
| Browser and axe | 40 pass: 28 of the open branches, 12 probes of this mission |

The probes cover, in light and dark: the unfinished list on both pages, the
activations that could not be read, the refused closures on the create page, the
forgotten file in a real browser, and the new address. They are not committed,
because the browser test setup is not on this mission's base.

## The address of the create page

`/activations/-/new` was opened and reloaded through the real host over a
production build, with a stub in place of Charter.

| Address | Page |
|---|---|
| `/activations/-/new` | New activation |
| `/activations/-` | the activation called `-` |
| `/activations/new` | the activation called `new` |
| `/activations/-/new/D1` | an artefact in force under `-` |

An id fills one segment, so no id reaches the create page. The artefact page has
one segment more than the create page, so neither can match the other's address.

## Reviews

Grounding, specification, tasks and the work package were each reviewed. The
work package was approved, then reopened because a sentence of the document
changed afterwards. Two further opinions, on correctness and on design, found no
product defect and asked for two wordings; these were changed and checked before
the last approval.

No override option was used. The status log marks the two moves backward, out of
approval and out of review, as forced, because the tool records every move
backward so; `retrospective.yaml` counts the first of them as an override.

## Not verified

- Nothing ran against a real Charter, only against stubs.
- Whether Charter accepts `new` as an activation id.
- Whether Charter ever sends an empty page that names a next one. Its contract
  does not rule it out.

## Found nearby, not changed

1. The State filter of an activation can show "every state" while the address
   still asks for one: choose `inactive`, let the summary lose that state, press
   "Read again".
2. An activation whose id holds a dot, such as `my.project`, gives 404 when its
   page is loaded or reloaded through the host.
3. The ids `.` and `..` are resolved away on a reload.
4. Focus is lost when "Load more" goes, and no live region says that a further
   page was empty too.
5. A pack that an activation names but the offering lacks has no checkbox, yet
   is kept on saving.
6. The packs of an activation do not show the closures Charter refuses.
