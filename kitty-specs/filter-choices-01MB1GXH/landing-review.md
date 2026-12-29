# Landing review: filter-choices

The last check before the clean branch is offered for a pull request. Commit ids of the clean branch: `d479057` (#41) and
`4dcfccb` (#45).

## Each commit alone

Each in a fresh clone, with the dependencies of the same lock file. The parent branch has 85 web UI tests and 39 host
tests.

| Commit | Web UI tests | Host tests | Production build |
|---|---|---|---|
| `d479057` | 88 pass | 39 pass | passes, no budget warning |
| `4dcfccb` | 130 pass | 39 pass | passes, no budget warning |

Of the 45 new tests, 33 fail on the unfixed code; 12 are guards, each proved by breaking the code it guards. See
`red-proof.md`, also for what was seen in Chromium.

## With the open changes

Merged in this order, then tested as one tree:

| Branch | Commit |
|---|---|
| `claude/5-graph-view`, with `claude/15-axe-checks` at `4053d64` | `8560f95` |
| `claude/8-parent-packs`, with `claude/18-registration-display` at `9b37023` | `dede24f` |
| `claude/16-test-gaps` | `d9e075e` |
| `claude/explorer-fixes` | `f20b903` |
| `claude/markdown-fixes` | `e3292be` |
| `claude/filter-and-dot-ids` | `4b4a608` |
| `claude/17-https-allowlist` | `6d630c9` |
| `claude/mission-type-page` | `2a5e494` |
| `claude/readable-links` | `d8ed2f3` |
| this mission | the product files of `4dcfccb` |
| `claude/refused-roots` | `211542f` |

- This mission adds no conflict. The other open branches have conflicts among themselves, which were resolved for the
  trial only.
- 1097 web UI tests and 39 host tests pass, and the production build passes.
- Browser accessibility checks: 93 pass, 19 are skipped by the suite itself, 6 fail. The same 6 fail without this
  mission: `claude/15-axe-checks` still opens `activations/new`, which `claude/explorer-fixes` moved.
- `claude/readable-links` changes which kinds a pack offers. The Kind filter takes the names from the page, so both fit.

With `claude/mission-unlisted-roots` at `ffb21fc`, `claude/no-false-replace` at `de9a94a` and `claude/narrow-top-bar` at
`922ba74`, and without the branches above: no conflict, and 263 web UI tests pass. The line that reads the kinds again
lands inside the `reloadActivation()` of the first one, right after the presets, so "Read again" and a write both keep it.
With `claude/mission-delete-unreadable` at `ef8421d` alone there is no conflict either, and 161 web UI tests pass; that
run was made before the second landing pass.

## Second opinion on the whole change

Two fresh reviewers: one as the maintainer, one for correctness, in Chromium against a real Charter. Both approve.

| Finding | Outcome |
|---|---|
| Who presses "Try again" and scrolls on is taken back to the filter when the answer comes | repaired: the focus moves, the page does not scroll; tested, red before, and seen in Chromium |
| No test fails when the focus also moves after another refusal, for a person who left the button | tested; red with that break |
| The Kind filters offer kinds that Charter refuses (one on an activation, six on a pack) | not here: `claude/readable-links` repairs it. With real Charter, every kind is answered in the merged tree |
| A list of kinds without `kinds` in it looks like no kinds | not here: it breaks Charter's contract, and the adapter checks the shape of no answer |
| The plan said the page reads again after a stale write | corrected: it does when the person asks for it |
| The Kind filters deserve a point of their own in `docs/architecture.md` | done |
| A tracer file and the record of the browser run were missing | added |
| The repairs of the review stood in commits of their own | folded into the commit for #45 |

## Second landing pass

A fresh reviewer over the whole change: "land", with nothing that blocks. The orchestrator of the missions ran the 128 web
UI tests and 39 host tests of that state again, and the checks of the fork passed.

| Finding | Outcome |
|---|---|
| The focus also moves to the filter for a person who had left the button for nothing | repaired: it moves only when the button has it as it goes away; tested, red before, and tried in Chromium in seven ways on both pages |
| The record of the review of the work package is one line | it names where the substance is |

That reviewer did not verify Chromium, axe, a screen reader, a real Charter, each commit alone, or the large trial merge.
The repair was made after that pass. The counts and the browser checks above are those of the repaired code, and no
second reader has seen it.

## Still needed, still fitting

- No other open branch repairs either issue.
- The layers of `docs/architecture.md` are kept: the new organism takes only a type from the state.
- No new dependency, no skipped or weakened test, no existing test edited.
- Acceptance waived the check for `src/` and `tests/` at the top, because this repository has `web-ui/` and `host/`.

## Not verified

- A Charter that itself refuses the kinds: the refusals and failures were made by intercepting the answer.
- Reading the kinds again after a write against a real Charter: that is covered by a unit test only.
- Browsers other than Chromium, and a screen reader.
