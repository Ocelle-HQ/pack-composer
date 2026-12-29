# Landing review: explorer-truth-fixes

The last check before the clean branch is offered for a pull request. Commit ids
of the clean branch: `5702ee6` (#24), `4ab2c06` (#27), `ada9ce0` (#28) and
`f1053fa` (what Charter could not read or refuses; no issue).

## Each commit alone

Run with the packages of a clean `npm ci`. The base has 77 web UI tests and 20 host tests.

| Commit | Web UI tests | Production build |
|---|---|---|
| `5702ee6` | 84 pass | passes, no budget warning |
| `4ab2c06` | 92 pass | passes, no budget warning |
| `ada9ce0` | 107 pass | passes, no budget warning |
| `f1053fa` | 115 pass | passes, no budget warning |

All 20 host tests pass on each of them. Of the 38 new tests, 20 fail on the
unfixed code on the assertion they are about; 18 are guards, each proved by
breaking the code it guards. See `red-proof.md`.

## With the open changes (NFR-003)

Merged in this order, then tested as one tree:

| Branch | Commit |
|---|---|
| `claude/18-registration-display` | `9b37023` |
| `claude/15-axe-checks` | `4053d64` |
| `claude/16-test-gaps` | `d9e075e` |
| `claude/explorer-fixes` | `f1053fa` |

- All four merge with 0 conflicts.
- One follow-up edit is needed in `web-ui/e2e/accessibility.spec.ts`, which
  exists only on the branch of #15: the entry `'activations/new'` becomes
  `'activations/-/new'`, its `url` becomes `/activations/-/new`, and the test of
  a refused create, which looks the entry up, names it the same way. Whoever
  merges second makes it.

| Suite on the merged tree | Result |
|---|---|
| Web UI | 336 pass |
| Host | 20 pass |
| Browser and axe | 58 pass: 46 of the open branches, 12 probes of this mission |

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

The review of the pull request approved it with one finding: no test covered a
list that holds items and then gets an empty last page. Judging only that last
page would have hidden the rows with every test green. The code was right; one
guard was added to the commit for #28, and the checks above were run again on
the commits that changed and on the merged tree.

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
