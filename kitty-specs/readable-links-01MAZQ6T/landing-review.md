# Landing pass

Two fresh reviewers read the whole change against `main` as a maintainer would, one for correctness, one for design, clarity and the public record. Neither found a must-fix.

| Finding | Severity | Outcome |
|---|---|---|
| The architecture document does not say that the filters send `artifactKind` | should fix | folded |
| The pull request text said that the product has no list of kinds. It has one, for the body of an artefact's page, older than this change | should fix | text corrected |
| The text said that all links of the list are underlined. The pack's name in each row is not | should fix | text and commit message corrected |
| The text has no list of what is not verified, and explains none of its words | should fix | folded |
| The reason for `artifactKind` stood at one of its two uses | nit | moved to the member |
| The fixtures did not say why the list with the anti-pattern is kept apart | nit | folded |
| The fixture's page size did not fit its items (review of the package) | nit | folded |
| If Charter refuses the kinds or cannot be reached, both filters offer only "every kind", without saying why. So it was before | nit | reported, not changed |

## Second landing pass

Two more fresh reviewers read the finished branch. The one for correctness would land it as it was; the one for design and the record asked for corrections of wording first.

| Finding | Severity | Outcome |
|---|---|---|
| A row of a kind without any `_links` is in no test: every row without a list had `_links: {}`. A filter that takes such a row for one with a list passed all tests | should fix | a test added; it alone fails with that filter ([red-proof.md](red-proof.md)) |
| "No list of the kinds Charter can show" in the architecture document says too much: `activation.state.ts` names three kinds, to choose which body is read | should fix | the sentence names what no list decides: which names are links, and what a Kind filter offers |
| A stray line break in that paragraph | nit | removed; the last sentence stays in the commit on the word of the filters, which still reverts alone |
| The record says that Charter refuses three states of the State filter, the pull request text that only one was tried | should fix | all six asked for again on two activations: `required`, `locked` and `skipped` are each refused with `400`. The record was right and now says how it was measured |
| The research says that the contract does not name the word for the activation's list. It does, in `ActivatableKind` | should fix | corrected |
| The result of the merge with the other open branches is in no record | should fix | below |
| If Charter cannot answer its kinds, both filters offer only "every kind" | nit | older than this change; reported, not changed |

One fresh reviewer read these corrections and would land them. Of three nits two are folded: a clearer title of the new test, and "an artefact's name" in the architecture document, because the pack's name in a row is always a link. Not folded: a sentence there on what an activation's filter offers, because this change does not touch which kinds those are.

## Merged with the other open branches

The three product commits, with these branches merged one after the other in a separate clone. No merge had a conflict.

| Branch | Head |
|---|---|
| `claude/18-registration-display` | `9b37023` |
| `claude/15-axe-checks` | `4053d64` |
| `claude/16-test-gaps` | `d9e075e` |
| `claude/explorer-fixes` | `f20b903` |
| `claude/markdown-fixes` | `e3292be` |
| `claude/filter-and-dot-ids` | `4b4a608` |
| `claude/mission-type-page` | `2a5e494` |
| `claude/17-https-allowlist` | `6d630c9` |

Web UI tests: 445 passed. Host tests: 39 passed. Browser accessibility checks: 46 passed, light and dark, after one edit made only in that clone. `claude/explorer-fixes` moves the page `activations/new` to `activations/-/new`, and the checks of `claude/15-axe-checks` still name the old address. Whichever of the two is merged second needs that edit; this change does not cause it.

## Seen with a real Charter

Chromium against `service-v0.1.0-rc.10` with Open Packs `v0.4.0`, the same script before and after the change. The activation builds on `general-purpose`; the pack is `foundation`.

| | Before | After |
|---|---|---|
| Items in the list | 445 | 445 |
| Names that are links | 445 | 300 |
| Reads behind the links | 300 times 200, 145 times 404 | 300 times 200 |
| One page opened of each linked kind | `anti_pattern` refused, 10 kinds shown | 10 kinds shown |
| Kind filter of the activation, refused choices | 1 of 13 | 0 of 13 |
| Kind filter of the pack, refused choices | 6 of 17 | 0 of 12 |
| Select, unselect, exclude, reactivate an anti-pattern | done | done |
| A plain name under the pointer, light and dark | — | no underline, text cursor |
| A link at rest, light and dark | no underline | underlined |
| axe, activation page | light: contrast 5, label 1; dark: label 1 | the same |
| axe, pack page | light: contrast 2, label 1; dark: label 1 | the same |

The findings of axe are those of `main`; an open pull request repairs them.
