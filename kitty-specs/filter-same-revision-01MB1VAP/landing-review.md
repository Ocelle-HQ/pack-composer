# Landing pass

Two fresh reviewers read the whole change, one the code as a maintainer would, one what a person sees and the record. Both: "land after folds", with no blocker. The first then looked at the folds: "land".

| Finding | Severity | Outcome |
|---|---|---|
| The spec says that the note never comes after a filter for a change elsewhere. It does when Charter does not answer the question about the pack | medium, record only | spec and plan say "while Charter answers" |
| The note is announced also while another tab is open, and speaks of "the list below" | low | it says "the list of artefacts" |
| On a narrow window the button moves away when it is pressed, because the short sentence takes less room | low | the sentence keeps its room. On a pack the button still moves down by 20 pixels: the line "Reading Charter again…" above the facts is older |
| Two cases in which nothing is said have no test: another pack changes once more, and an unchanged pack without a fingerprint | low | tested, each with its break |
| The sentence of `docs/architecture.md` on a missing fingerprint broke the next one and was too narrow | low | rewritten |
| The comparison on a pack rebuilds by hand what Angular's `resource` does | low | is a resource now, with the same tests and less code |
| That resource has no value when the question itself breaks, and the page is not drawn. The adapter never lets that happen | low | the note comes; tested |
| When the facts could not be read at first and another pack changed since, the note comes although both are of one revision | low | kept: the page cannot tell, and the note says "may". Named in the spec |
| After a press that could not read the list, the note stands above the refusal | nit | kept: the refusal says what is wrong |
| "Reading Charter again…" is shown twice after a press | nit | kept: it is announced once |
| A test leaves open whether the button reads the offering, which `claude/unlisted-roots` adds | nit | kept |

The review of the work package before that approved it with five low findings. The place of the focus after a press got a test, and a guard that could never matter was taken out. The exception for a missing fingerprint is in the documentation now. A false alarm is the one in the table above. One test reads a private signal, because a comparison that never ends would show nothing. The note stands in the tab of the list only.

## In the browser

Chromium with the built page and a stand-in for Charter, for a pack and an activation, light and dark, at 1200, 480 and 320 pixels: the note comes after a filter, the focus stays on the filter, Tab reaches the button, the focus stays on it while the page is read and goes to the list after that, and all is of one revision. The note is not wider than the page. There was no uncaught error. An unsaved choice of packs stays after a press; it is lost when the stored packs themselves changed, as with "Read again" at the top.

axe finds nothing in the note, before and after a press. On this branch it finds the contrast of the tabs in light, which is older; merged with the other branches it finds nothing on both pages.

This look found one fault that no test could: the text of the note was small and grey. It is of full size and colour now.

Not looked at: a real Charter, another browser, and a screen reader.

## Merged with the other branches

In a separate clone, all of these together:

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
| `claude/8-parent-packs` | `f7efb04` |
| `claude/refused-roots` | `211542f` |
| `claude/filter-choices` | `788125b` |
| `claude/delete-unreadable` | `62a703e` |
| `claude/6-drafts-open-edit-save` | `29293a9` |
| `claude/unlisted-roots` | `02eb68a` |
| `claude/narrow-top-bar` | `4030f36` |
| `claude/enlarged-text` | `d1b0b4c` |
| `claude/dialog-fits` | `de91d72` |
| `claude/late-answers` | `e34cf54` |
| `claude/mission-focus-while-changing` | `d1fd0e5` |
| `claude/mission-stale-notice-goes` | `ec65d0e` |

| Checks | Result |
|---|---|
| Web UI tests | 1676 of 1676 pass |
| Host tests | 39 of 39 pass |
| Browser checks | 154 pass, 7 fail, 19 are skipped by the suite |

The 7 browser checks are those that fail without this change, too: six over `activations/new`, where two of the branches disagree, and the relations on a narrow window with `claude/narrow-top-bar`. They ran before the last line of code, the one for a question that breaks. Four web UI tests of `claude/16-test-gaps` and `claude/explorer-fixes` need the corrections that the mission `load-more-after-change` holds; they were applied.

This change meets the others in three places, and both sides are kept:

- `claude/filter-choices` puts the filter into a component of its own. The note stands below it, in both pages.
- `claude/unlisted-roots` reads the offering again with "Read again" at the top. The button of the note does the same then.
- `claude/mission-focus-while-changing` changes the page and the state of an activation at the same places.
