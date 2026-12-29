# Landing pass

A fresh reviewer read the whole change against `main` as a maintainer would, for correctness, and would merge it. They ran 3000 random orders of requests, answers, refusals and changed choices, once and not kept: no old answer was shown as new, and no section stayed in "Loading".

| Finding | Severity | Outcome |
|---|---|---|
| Presets does not say that it was the packs that were refused | should fix | one line in the page |
| A view can be loading and refreshing at once, when a choice is left before its answer and made again without anything looking at it in between. No page gets there today | nit | repaired, with a test |
| When a section can be read again, its button goes and the focus is lost. "Try again" did the same before | nit | reported (open-kitty/pack-composer#62) |
| The revision of a held pack is not read again after it is replaced | older | left to `claude/18-registration-display`, which repairs it |
| Register does not say why the offering could not be read | older | the same |

A second fresh reviewer read the finished commits, the pull request text and this record, for design, clarity and truth. They found no fault in the code and asked for corrections of the text first.

| Finding | Severity | Outcome |
|---|---|---|
| "One at a time, at most once more" is not true of the paged lists, which start anew at each press as before | must fix | the document, the commit and the text say so |
| "One request less" for one press holds only for an activation with one pack | must fix | one less for each pack |
| The random orders, the browser check and the merges stood in no record | must fix | below and above |
| The plan and the research describe an earlier scope | should fix | brought to the final one |
| "Each part was broken" is too strong: no test fails without the style that hides the announcer's element | should fix | said in the text and in [red-proof.md](red-proof.md) |
| `ui/` now uses the Angular CDK directly, which the table of layers does not say | should fix | added |
| The rule on the five states grew hard to read | should fix | it is as on `main` again; reading again has a section of its own |
| The same comparison of ids stands in two states | nit | left, because open branches change both files |
| Two imports from one file | nit | left: on one line they conflict with `claude/delete-unreadable` |

The same reviewer read these corrections and would merge the finished branch.

## In the browser

Chromium, with made-up answers held back for 1.2 or 1.5 seconds, light and dark, `main` beside this change.

| Page | `main` | This change |
|---|---|---|
| Connection, unavailable, "Try again" | no note, nothing said | 2 notes, said once |
| Connection, empty, "Read again" | 2 notes, said twice | 2 notes, said once |
| Connection, one section refused, "Read again" | 1 note, said once | 2 notes, said once |
| Connection, refused, "Read it again" | no such button | 2 notes, said once |
| Presets of an activation whose packs are refused or unavailable | "Loading" | the reason and a button; pressing it reads the packs once and their presets once, and shows them |

On Connection the focus stayed on the button in every case. The announcer's element is 1 x 1 pixel, and its words are gone afterwards. axe reports the same on both, all of it older: the name of the link "Connection status", and on an activation in light colours the contrast of the tabs that are not chosen.

## Merged with the other branches

The five product commits, in a separate clone. No merge had a conflict from this change. The open pull request branches, all merged together:

| Branch | Head |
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

All 1070 web UI tests (1042 without this change) and 39 host tests pass there, and the build is 678 kB at the start, without a budget warning. Of the 118 browser accessibility checks 93 pass, 19 are skipped and 6 fail. The same 6 fail without this change: two of the branches disagree about `activations/new`.

Branches of other missions under way at the same time:

| Branch | Head | Merged | Web UI tests |
|---|---|---|---|
| `claude/unlisted-roots` | `b070e0a` | all six together | 328 pass |
| `claude/refused-roots` | `211542f` | all six together | 328 pass |
| `claude/filter-choices` | `788125b` | all six together | 328 pass |
| `claude/delete-unreadable` | `62a703e` | all six together | 328 pass |
| `claude/no-false-replace` | `de9a94a` | all six together | 328 pass |
| `claude/narrow-top-bar` | `922ba74` | all six together | 328 pass |
| `claude/mission-enlarged-text` | `514daa6` | alone | 103 pass, before the landing pass |
| `claude/mission-6-draft-packs` | `69c57c3` | alone | 176 pass, before the landing pass |
