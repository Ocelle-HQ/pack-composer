# Landing pass

## Merged with the open branches

All of these together with this change, in a throwaway tree on `claude/readable-links` (`d8ed2f3d`):

| Branch | Head | Alone with this change |
|---|---|---|
| `claude/18-registration-display` | `9b370238` | no conflict |
| `claude/15-axe-checks` | `4053d64b` | one conflict, in the stand-in |
| `claude/16-test-gaps` | `d9e075ef` | no conflict |
| `claude/explorer-fixes` | `f20b9033` | no conflict |
| `claude/markdown-fixes` | `e3292be8` | no conflict |
| `claude/filter-and-dot-ids` | `4b4a6081` | no conflict |
| `claude/17-https-allowlist` | `6d630c9f` | no conflict |
| `claude/mission-type-page` | `2a5e494b` | no conflict; 150 of 150 tests, build, and seen with 0.2.0 |
| `claude/5-graph-view` | `8560f953` | the conflict it has with the base already, in the stand-in |
| `claude/8-parent-packs` | `f7efb045` | no conflict |
| `claude/refused-roots` | `211542f4` | no conflict |
| `claude/filter-choices` | `788125b5` | no conflict |
| `claude/delete-unreadable` | `62a703e5` | no conflict |
| `claude/6-drafts-open-edit-save` | `29293a93` | no conflict |
| `claude/unlisted-roots` | `02eb68af` | no conflict |
| `claude/narrow-top-bar` | `4030f36e` | no conflict |
| `claude/enlarged-text` | `d1b0b4c1` | no conflict |
| `claude/dialog-fits` | `de91d720` | the conflict of `claude/15-axe-checks`, which it contains |
| `claude/late-answers` | `e34cf545` | no conflict |
| `claude/close-unknown-notice` | `f1e25c69` | no conflict |
| `claude/filter-same-revision` | `d986c078` | no conflict |
| `claude/summary-says-why` | `afdef006` | no conflict |
| `claude/register-stale-notice` | `2607af2d` | no conflict |

| Checks | Without this change | With it and the two patches |
|---|---|---|
| Web UI tests | 1712 of 1719 pass | 1754 of 1754 pass |
| Host tests | 39 of 39 pass | 39 of 39 pass |
| Browser checks | 154 pass, 7 fail, 19 skipped | the same |

The conflict of this change is in `testing/fixture-charter-port.ts`, in `packArtifact`: the mission type keeps the body that `claude/15-axe-checks` gives it, every other kind has its body under the member its kind names, and both have `completeness`. The conflicts among the other branches were there before; both sides were kept.

The failures without this change belong to other branches. Four web tests need the patches in the record of `claude/load-more-after-change` (`research/16-test-gaps.patch`, `research/explorer-fixes.patch`). Three expect the old words after a stale refusal and need the test part of `research/pull-request-40.patch` from the record of `claude/register-stale-notice`. With these, all pass, with this change and its patches too. The seven browser checks are known: six over `activations/new`, where two branches disagree, and the relations on a narrow window with `claude/narrow-top-bar`.

Two open branches need a patch once this change is in:

- `research/graph-view.patch` for `claude/5-graph-view`: a relation leads to an item through the link `effective-artifact`, which 0.2.0 no longer sends for most kinds. The patch reads `meta` first. Its one new test fails without it. With the patch, the relations of a directive, a tactic and a mission type were opened with both released Charters: the same headings, relations and links.
- `research/15-axe-checks.patch` for `claude/15-axe-checks`: its browser check finds the version of the service by its text alone, and with 0.2.0 the contract and the packs contract have the same. It now looks beside the term. The mission type of its stand-in gets its lifecycle under the contract's name. Without the patch two checks of the connection page fail, in light and dark, and the check of the lifecycle would.
