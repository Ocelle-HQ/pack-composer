# Landing pass

A fresh reviewer read the whole change as a maintainer would, after the independent review of WP01 had approved it. The product change, its tests and the sentence in the architecture document can land as they are. What was found was in the record:

| Finding | Severity | Outcome |
|---|---|---|
| `design/check.mjs` waits for ever when the host cannot start | should fix | it says so and ends; tried with a port that is taken; the host is ended first |
| The checklist had the title of another mission | should fix | corrected |
| A tracer entry gave a false reason for the place of the button | should fix | corrected |
| The analysis report was long and older than the plan | nit | recorded again |
| The script did not say what it needs | nit | it does |
| The sentence in the architecture document was corrected in a commit of its own | nit | the pull request has it in the product commit |

The review of WP01 found that sentence too broad, because New activation and Register have outcomes that cannot be closed. It speaks of a change of an activation now.

After these reviews only the parent was merged in, with its last repair. No product file of this change was touched by that.

## Known limits

New activation and Register show outcomes that cannot be closed, whatever the outcome. That may be intended; the operator decides.

## Merged with the open pull requests

In a separate clone. Some of these branches conflict with each other, and with the parent of this one, without this change; those conflicts were resolved there only, keeping both sides. This change then merged on top without a conflict.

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
| `claude/list-keeps-pages` | `c2e3f80` |
| `claude/mission-stale-notice-goes`, the parent, final | `ec65d0e` |

| Tests | Without this change | With it |
|---|---|---|
| web UI | 1532 passed | 1536 passed |
| host | 39 passed | 39 passed |
| in the browser | 154 passed, 7 failed | 154 passed, the same 7 failed |

The seven are known: three checks around `activations/new`, light and dark, where `15-axe-checks` and `explorer-fixes` clash, and one of `relations.spec.ts` with `narrow-top-bar`.

## Not verified

- With a real Charter: the browser check uses a stand-in for it, behind the real host.
- With a screen reader, or in another browser than Chromium.
