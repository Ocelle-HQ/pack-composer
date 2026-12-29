# Landing pass

Two fresh reviewers read the whole change as a maintainer would, one for correctness, one for design, clarity and the record. Neither found anything that must be fixed. What they found:

| Finding | Severity | Outcome |
|---|---|---|
| A delete of "one" that is done after the address names "two", but before "two" is drawn, still leads away from "two" | should fix | folded, with a test that fails without it: the page compares the address |
| While "New activation" waits to go to the created one, "Create activation" can be pressed again and creates a second one | should fix | folded, with a test that fails without it: the page stays locked until it goes on |
| An answer that comes during the switch itself is not told again on return | nit | known limit in [plan.md](plan.md) |
| When a delete is done while another page is loading, and that page never comes, the page still shows what it had read | nit | known limit in the plan; Charter refuses a further change, because it names the old revision |
| A comment in a test promised more than the test has | should fix | corrected |
| NFR-001 did not say what [red-proof.md](red-proof.md) says | should fix | corrected |
| The sentence in the architecture document was hard to follow, and a comment said that every write is read again | nit | reworded |
| The plan named the wrong constraint; the analysis report had old checksums; the requirements stood at "Open" | nit | corrected |
| `activation.state.ts` imports from `@angular/core` twice | nit | left, so that `claude/unlisted-roots` merges without a conflict; to be joined when both are in |
| A comment in `activation-editor.ts` also says that every write is read again | nit | left: older, and outside this change |

The first form of the second repair changed a line that `claude/explorer-fixes` moves. It now uses the lock the page already has, and merges.

A third fresh reviewer read the pushed mission branch: land, with no change to the code. They found that the acceptance matrix still had placeholders (filled in), and named two things that are left: the answer lost during the switch, listed above, and that one map of outcomes by id would be simpler.

The reviews of the plan, of the tests and of the work package are in [research.md](research.md).

## The review gate

The reviewer of the work package judged it fit to approve, with no finding that must be fixed. Spec Kitty has not accepted that verdict, so the package still stands at "in review".

It refused three times: once because the issue matrix was not filled in, and twice with `SINGLE_BRANCH_REVIEW_NOT_INDEPENDENT`. The implementer's first claim recorded the tool's name but no profile. The implementer and the reviewer were separate agents, but the log cannot prove it. Between the two refusals the package was handed in again with the implementer's profile (`--as-implementer`); Spec Kitty does not count a profile that is given after the review was claimed.

So the acceptance matrix names each criterion and its evidence, but every result stays "pending": a mission is accepted only after its package is approved.

No force option was used. The event log says `"force": true` for the second hand-in: Spec Kitty writes it itself when a package goes back from review.

## Not repaired here

| What | Where it goes |
|---|---|
| Once the page is left altogether, nothing tells how a change ended; so too for a refused create | open-kitty/pack-composer#61 |
| An answer that comes while the activation is being read does not start another read | `claude/reread-after-change` |

The confirmation of a readable activation that stays open when the address changes was seen in a component test only. In Chromium the browser's history closes it.

## Against a real Charter

Charter `0.1.0-rc.10` with real packs, through the host, in Chromium, with the browser's history. The answer was held back until the person had gone on.

| Case | Before | Now |
|---|---|---|
| delete "one", changed in the meantime (`412`), straight on to "two" | "two" is locked, then says that nothing was written | "two" can be used and says nothing; back on "one", it is told there |
| delete "one", done (`204`), straight on to "two" | the person is taken to the list | the person stays; back on "one", it says that the delete is done |
| the same, one step at a time through the list | the person is taken to the list | the person stays |
| delete "one", then ask for "Packs", which is still loading | ends at the list of activations | ends at "Packs" |
| create, then go to "Packs" | ends at the new activation | ends at "Packs" |
| create, then ask for "Packs", which is still loading | ends at the new activation | ends at "Packs" |

## Merged with the open pull requests

In a separate clone, on `claude/delete-unreadable` `62a703e`. `5-graph-view` and `8-parent-packs` conflict with others of these branches without this change too; those conflicts were resolved there only. This change then merged on top without a conflict.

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
| `claude/refused-roots` | `211542f` |
| `claude/5-graph-view` | `8560f95` |
| `claude/8-parent-packs` | `dede24f` |

| Tests | Without this change | With it |
|---|---|---|
| web UI | 1089 passed | 1115 passed |
| host | 39 passed | 39 passed |
| accessibility in the browser | 93 passed, 6 failed | 93 passed, the same 6 failed |

The six are three checks around `activations/new`, light and dark: a known clash of `15-axe-checks` and `explorer-fixes`.

These branches together, and this change on top, also merge without a conflict; 354 web UI tests passed: `claude/unlisted-roots` `b070e0a`, `claude/filter-choices` `788125b`, `claude/no-false-replace` `de9a94a`, `claude/narrow-top-bar` `922ba74`, `claude/refused-roots` `211542f` and `claude/reread-after-change` `4f07e53`.
