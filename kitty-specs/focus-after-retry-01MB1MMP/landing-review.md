# Landing pass

A fresh reviewer read the whole change as a maintainer would. Their verdict was "land after folds".

| Finding | Severity | Outcome |
|---|---|---|
| A list that is read anew and stays, but without the row that had the focus, still loses it, although `docs/architecture.md` says otherwise | medium | the frame watches its whole content, and looks last; a test |
| The branch does not stand on the newest base | medium | the pull request branch does |
| The section "Local host" is announced as "Charter's answer" | low | it is named "Answer" |
| Commit messages of the mission branch name an AI model | low | the pull request branch has none |
| A comment on the button of a later page is not true of all its buttons | nit | corrected |
| Pressing "Exclude" with the keyboard loses the focus, before this change too | older | not repaired here: open-kitty/pack-composer#65 |

The same reviewer read these corrections: land.

## In the browser

Chromium with made-up answers that were held back, the base beside this change. "Reason" is the text that says why.

| Case | Base | This change |
|---|---|---|
| "Load more", first press | the button goes, the focus is on the body; Tab leads past 30 new artefacts and scrolls | the button stays; then the focus is on the first new artefact; Tab leads to the second |
| "Load more" failed (refused, unavailable) | two buttons; the focus is on the body | one button, with the focus |
| Asked again | reason and button go; the focus is on the body, during and after | reason, button and focus stay, with "Reading Charter again…"; then as at the first press |
| A section asked again | the focus is on the body afterwards | on the section; Tab leads to its first link |
| "Load more" pressed, then the list is read anew and fails | the focus is on the body | on "Try again" or "Read it again" |
| Connection, focus on a link in a section, the re-read is refused | not looked at | on "Read it again" |
| Activation, focus on a row that a newer answer does not hold | the focus is on the body | on the section |

The page never scrolled by itself. axe reports the same on both, all of it older: the name of the link "Connection status", the contrast of the tabs that are not chosen in light colours, and the level of the heading in a refusal. That refusal now stays while it is asked again, and its heading with it. The pages looked at were the list of activations (refused and unavailable, light and dark), an activation (light, unavailable) and a pack (dark, unavailable), each before and after asking again.

Not looked at: another browser, and a screen reader.

## Merged with the other branches

In separate clones, with the final code. The branches below, all merged together:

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
| `claude/refused-roots` | `211542f` |
| `claude/filter-choices` | `788125b` |
| `claude/unlisted-roots` | `b070e0a` |
| `claude/delete-unreadable` | `62a703e` |
| `claude/narrow-top-bar` | `922ba74` |
| `claude/mission-enlarged-text` | `964b34f` |
| `claude/mission-late-answers` | `be42575` |

All 1282 web UI tests and 39 host tests pass there. Of the 99 browser accessibility checks that run, 92 pass and 7 fail. Six fail without this change too, because two of the branches disagree about `activations/new`; the seventh, the relations on a narrow window, is known with `claude/narrow-top-bar`.

`claude/no-false-replace` (`de9a94a`) conflicts with `claude/8-parent-packs`, so it was merged alone: 264 web UI tests and 20 host tests pass, without a conflict.

Conflicts of this change are in three files, and both sides are kept:

- `pages/pack.page.ts` and `pages/activation.page.ts`: `claude/explorer-fixes` wraps the table in an `@if`, and `claude/filter-choices` and `claude/5-graph-view` add imports. `app-later-page` takes the place of the two blocks below the table.
- `state/paged-list.ts`: `claude/explorer-fixes` adds `isEmpty` beside `lastPageStart`.
