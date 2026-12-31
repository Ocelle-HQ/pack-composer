# Landing review

A reviewer who had not written the code read each link against the one before, and the whole against `main`, as the maintainer would. Their verdict: nothing blocks the merge. They worked in Chromium with the fixtures too.

| Finding | Link | Outcome |
|---|---|---|
| The button below a list ignores a press while the page is read, and said so only for the first page | 71, 89 | repaired, with tests |
| 88 and 89 read the rest of the page by themselves, which 93 takes back | 88, 89 | left, because each link is a pull request of its own. Their texts say so: merge 88, 89 and 93 together |
| When a list is refused again while it starts over, two notes come at once and a screen reader says only the later one | 93 | left: both are on screen, and it is rare. The comment says so now |
| The document says that the note comes also when an activation cannot be compared; that is so only for a pack | 93 | corrected |
| A test helper that nothing uses | 93 | gone |
| Tests go to an address that the application no longer has | 90, 77 | corrected |
| The README does not say what the browser checks cover now | 90, 77 | corrected |
| Two paragraphs of the document are hard to read | 93, 94 | written anew, shorter |
| The same stand-in in two test files of the paged list | 86, 88 | one, in `testing/paged-list.ts` |
| `linkIn()` is the same in two tables | 71 | left: each table needs the method, and it is one line |
| Found when the other open change for Charter 0.3.0 was merged for a trial: the check of the bar at the top had Charter's version written out | 77 | it takes the version from the application, and passes with both |
| Found by the work on another open change: the check of the tabs fails now and then, because it can measure before the page's own font is in | 77 | the checks that measure wait for the fonts; see `red-proof.md` |
| Found by GitHub's machines: the connection page is 1 px too wide where the font is drawn wider | 77 | labels that are too wide alone wrap, lists to filter by shrink, a check with the letter spacing of WCAG 1.4.12 |
| Two stand-ins for Charter are alike, in `pack-replaced.spec.ts` and `filter-after-change.spec.ts` | 89, 93 | left as work of its own |

## Older than these changes

- After an unknown outcome the notice says "Read the activation again before deciding", although the page does so by itself.
- `emptyWhenNone` in `paged-list.ts` is used by a test only.
- `activation.state.ts` imports twice from two files.

## The review of the work package

The first round refused the work for two reasons. One rule let the list of a pack mix two revisions, and a join had left two buttons without a test after a refusal. Both are repaired, each shown by the breaks the reviewer named. `plan.md`, `red-proof.md` and `test-joins.md` are corrected.

Before the second round the work package was set back to its start once, by force and with the operator's leave. The reason was the record, not the work: the first hand-in did not name the implementer's profile, so the tool could not tell implementer and reviewer apart and refused every approval. `review-cycle-2.md` is that reset. It is no second rejection. The tool names the reviewer there, because the reset had to come from the review; the session that led the work entered it, not the reviewer.

A second reading of the repairs would approve them. It found an order of answers in which a list can still mix, older than this work, that SC-002 did not name; and a missing check that a section's button does not say that it is unavailable. Both are settled.

The second round approved the work. The verdict is `tasks/WP01-the-points-of-the-review/review-cycle-3.md`.

`retrospective.yaml` counts two rejections. One was the first round; the other is the reset above.

This version of Spec Kitty keeps its events on a branch of its own, which is not pushed. `event-log/` is a copy of them, taken after the mission was closed.
