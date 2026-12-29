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
