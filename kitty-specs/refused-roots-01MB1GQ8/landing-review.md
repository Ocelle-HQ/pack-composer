# Landing review: refused-roots

The last check before the clean branch is offered for a pull request. The product commit of the clean branch is `4b495aa`.

## The product commit alone

In a fresh clone after `npm ci`: 87 web UI tests (77 before) and 20 host tests pass, and the production build passes without a budget warning.

Of the 10 new tests, 6 fail on the unfixed code on the assertion they are about; 4 are guards, each proved by breaking the code it guards. See `red-proof.md`.

## With the open changes (NFR-003)

Merged on `main` at `8d72e3f` in this order, then this branch, and tested as one tree:

| Branch | Commit |
|---|---|
| `claude/18-registration-display` | `9b37023` |
| `claude/15-axe-checks` | `4053d64` |
| `claude/16-test-gaps` | `d9e075e` |
| `claude/explorer-fixes` | `f20b903` |
| `claude/markdown-fixes` | `e3292be` |
| `claude/filter-and-dot-ids` | `4b4a608` |
| `claude/17-https-allowlist` | `6d630c9` |
| `claude/mission-type-page` | `2a5e494` |
| `claude/readable-links` | `d8ed2f3` |
| `claude/5-graph-view` | `8560f95` |
| `claude/8-parent-packs` | `dede24f` |

- The last two conflict with the branches before them, in files this mission does not touch, apart from `docs/architecture.md`, where the conflicts are at other rules. They were resolved by hand, and the same tree was tested without and with this branch. This branch itself merges with 0 conflicts.

| Checked | Without | With |
|---|---|---|
| web UI tests | 1042 pass | 1052 pass |
| host tests | 39 pass | 39 pass |
| browser checks | 93 pass, 6 fail, 19 skipped | the same, and the same 6 |

- The 6 come from two of the open branches: one moves the address of the page that creates an activation, the other still checks the old one. The 19 are checks that an open branch runs in light only.
- The production build passes on that tree.

## Accessibility (NFR-004)

axe finds nothing on the Packs tab with only refusals, with both, with neither, and with the offering refused, in light and dark, on the merged tree. This was a single run, not a test that stays.

## With a running Charter

The built page through the real host, with `service-v0.1.0-rc.10` refusing `python`: Charter's reason stands above the box for `foundation`. See `research.md` for what Charter answers in each case.

## Second opinion on the whole change

First round, before the branch was first pushed: two fresh reviewers, one for correctness and accessibility, one for design and the record. Both of this round approve.

| Finding | Outcome |
|---|---|
| "Charter refuses …" is a heading of the same level as the section it now stands in, so by headings the boxes seem to belong to it | left for a follow-up at first; repaired in the second round |
| The requirement for red-first tests claimed one guard too many; that for axe named three cases, not four | corrected |
| The sentence in the documentation was hard to read | reworded |
| The pull request text did not say that "Read again" leaves the refusals as they were | added |

Second round, the orchestrator's landing pass on `7589dc1`: two further fresh reviewers. Both say "land"; nothing blocks. They repeated the tests, the red proof and the breaks of the guards.

| Finding | Outcome |
|---|---|
| The level of the heading comes in with this branch, so it belongs here | `RefusedClosures` takes the level: 2 unless told otherwise, 3 on the Packs tab, as a real `h3`; two tests and an assertion on the page. The other pages stay as they are |
| The sentence in the documentation could be clearer | reworded |
| This record did not say which text and which round it meant | said |

## Still needed, still fitting

- `main` had not moved, and no open branch repairs this section.
- The layers of `docs/architecture.md` are kept, and it changes in the same commit. `README.md` describes nothing that changed.
- No new dependency, no skipped or weakened test, no existing test edited.
- Acceptance waived the check for `src/` and `tests/` at the top, because this repository has `web-ui/` and `host/`.

## Not verified

- Browsers other than Chromium, and a screen reader.
- A running Charter that offers nothing while the activation is still on screen; seen with fixture answers only.
