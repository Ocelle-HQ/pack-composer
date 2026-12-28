# Landing review

What was reviewed and checked before the pull request, on upstream `main` at `8d72e3f`.

## Reviews

1. WP01, first round: changes requested. Four required points and four optional ones, all fixed (`tasks/WP01-charter-behaviour-specs/review-cycle-1.md`).
2. WP01, second round, by another reviewer: approved with seven minor findings.
3. WP02: approved with six minor findings.
4. Final diff, correctness lens and design lens, both by reviewers new to the change: no high findings.
5. The changes made after approval, again by a new reviewer: approved with one medium and two low findings.

## Findings of rounds 2 to 5

| Finding | Outcome |
|---|---|
| Nothing looked at a list between a filter change and its new first page | test added |
| An empty later page with a further cursor was untested | case added |
| The pack choice starting again when the stored packs change was untested | test added |
| Values left in the form from another source were checked for one direction only | all six directions checked |
| Upper-case archive names untested | case changed to `PACK.ZIP` |
| Further pages keeping the chosen kind untested | kind checked on both pages |
| The id field was found by the absence of a `type` attribute | found by its label |
| Inline Markdown was checked only in paragraphs | heading, list item, header cell and data cell added |
| `&`, `"`, style text, further forbidden elements, start 0, breaks, rules and deletions untested | added |
| The assertion map did not say which checks went | said for each |
| Levels 5 and 6 looking like level 4 pinned a styling choice | test removed; they must still be styled |
| A title said the form carries nothing over, but the pack id and URL fields are shared | title now says what is sent |
| The test of a write that is not a delete held a second check | split into two tests |
| That split lost the only check that the activation page saves its packs | the test now saves, and checks the stored and the added pack in the request |
| Planning texts no longer match the tests in three places | listed under "Departures from the plan" |
| Four fixture values gave no reason | commented |
| One fact stood in two tables of the form spec | one table |
| An image could be let through unnoticed | image checked to be gone |
| The filtered fixture held rows of another kind | filtered |
| Three problem codes were made up | removed; the title is checked |
| The new page specs repeat a small set-up helper | not done: the existing specs do the same, and a shared helper would conflict with the sibling changes |

The specs do not check which marker a list shows: telling the markers apart needs the styling names.

## Departures from the plan

- `tasks/WP02-markdown-behaviour-and-safety.md` and `research.md` ask that levels 5 and 6 look like level 4. The tests ask only that they are styled.
- `tasks/WP01-charter-behaviour-specs.md` asks for Charter's code on the pages with further rows. The tests check the problem's title.

## Proof

- `mutation/charter.json` and `mutation/markdown.json` list every mutation; `mutation/result.txt` is the output of the runner: one full run, a rerun of K29 whose list entry held an outdated test title, and a rerun of the activation page after its last change. 175 mutations each turned the named tests red by an assertion, and 18 harmless changes broke nothing. All 119 new or rewritten tests are named by at least one mutation.
- The mutations ran in private copies. The product differs from `main` in no file but the eight specs.
- Web UI: 180 tests in 20 files pass (77 before), after a clean `npm ci`. Build passes. Host: 20 tests pass.
- The web UI suite also passes with the two sibling changes merged in: 249 tests in 21 files.

## Not verified

- A real browser: the tests run in jsdom.
- A real Charter: the answers are fixtures of the port's types.

## Reading the generated files

- `retrospective.yaml` counts forced moves. Spec Kitty marks every move back to an earlier lane as forced; here they are packages sent back for review. No check was overridden.
- The commit ids in the records are those of the mission branch.
