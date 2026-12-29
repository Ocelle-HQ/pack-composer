# Landing pass

Two fresh reviewers read the whole change against `main` as a maintainer would, one for correctness, one for design, clarity and the public record. Both would land the product change as it was. What they found:

| Finding | Severity | Outcome |
|---|---|---|
| When "Read again" succeeds while the confirmation is open, the confirmation still says that Charter refused to read the activation, and confirming deletes at the list's revision | nit | folded, with a test that fails without it ([red-proof.md](red-proof.md)) |
| The commit that set up Spec Kitty on the fork carries another trailer than the rest | must fix | that commit is in the history of the mission branch, which other branches share, so it stays there; the pull request's commits do not contain it |
| The plan names this file, which was not there | should fix | written |
| The plan misquotes the page by one word | nit | corrected |
| `mission-review-report.md` was not committed | nit | committed |

After the reviews the sentences in `README.md` and `docs/architecture.md`, two imports and one block of `activation.state.ts` moved, because an open branch changes the lines beside them. Nothing else about them changed, but for the wording of the entry in the architecture document.

A third fresh reviewer read these corrections and found no fault in the code. Folded from it: the architecture document says that this is the one write to an activation that does not name an entity tag the page read; two rows of the proof name a second failing test; the plan says exactly when the confirmation closes.

A fourth fresh reviewer made a landing pass over the pushed branch: land. It looked for a way to delete something the person did not confirm and found none, and six breaks of its own all turned tests red. It did not check a real Charter, Chromium, axe or the merges; those are below.

| Finding | Severity | Outcome |
|---|---|---|
| The section stands outside the live region, so a screen reader is probably not told that the revision is there and "Delete" can be used | nit | right: the refusal is an alert, the answer of the list was silent. One sentence in the live region now says whether the activation can be deleted. In Chromium it is added once, after the list's answer, and not again after "Read again"; no screen reader was run |
| The analysis report names old checksums of the specification and the plan | nit | recorded again |
| The requirements stood at "Open", the acceptance matrix at "pass" | nit | "Met" |
| This pass was not in the record | nit | here |

## Older than this change, not repaired here

| What | How it was seen |
|---|---|
| The answer to a write of `perform()` that comes after the page went on to another activation is shown there; a late success leaves that page | component test on `main`; for a `412` also in Chromium, with an answer made by the test |
| The confirmation for a readable activation stays open when the address changes, and then names and deletes the other one | component test on `main` only. In Chromium, going back in the history closes the confirmation, so no way there was found |
| When the confirmation for a readable activation is open and a new read is refused, confirming does nothing and says nothing | by reading |
| A late success also leaves the page when the person has gone to another part of the application | probed by the reviewer in a component test |
| On a screen 390 pixels wide the page of an activation is 586 pixels wide | in Chromium, for a readable activation too; the new section fits |

## Against a real Charter

Charter `0.1.0-rc.10` with the packs of Open Packs `v0.4.0` and its own configuration root, through the host, in Chromium. Run again on the final code.

| Case | Result |
|---|---|
| a pack is gone (`pack_unreadable`) | one `DELETE` with the list's revision in quotes, `204`, then the list of activations |
| the pack of a dependency is gone (`pack_dependency_unknown`) | the same |
| a dependency is out of range (`pack_dependency_out_of_range`) | the same |
| deleted in one tab, then in a second | one `DELETE`, `412`, "Nothing was deleted"; "Read it again" shows that it is gone, and "Delete" is disabled |
| the stored document is damaged (`unreadable` in the list) | "Delete" is disabled; the page says that it stays stored |
| no such activation (`404`) | no section; "Delete" is disabled |
| a readable activation | the list is not asked for; deleted at the entity tag of its read, as before |

axe finds nothing on the unread page, the confirmation or the stale notice that it does not find on the page of a readable activation. The confirmation is as wide as its box: 384 pixels, 320 on the narrow screen.

## Merged with the other open branches

In a separate clone. `5-graph-view` and `8-parent-packs` conflict with others of these branches without this change too; those conflicts were resolved there only. This change then merged on top without a conflict.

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

| Tests | Without this change | With it |
|---|---|---|
| web UI | 1042 passed | 1079 passed |
| host | 39 passed | 39 passed |
| accessibility in the browser | 93 passed, 6 failed | 93 passed, the same 6 failed |

The six are three checks around `activations/new`, light and dark: a known clash of `15-axe-checks` and `explorer-fixes`.

The branches of missions still under way also merge without a conflict: `mission-filter-choices` `b85f29b`, `mission-refused-roots` `dc2c6fe`, `mission-narrow-top-bar` `7d6a03a`, `mission-no-false-replace` `b5252c0` and `mission-reread-after-change` `6130a84` together (289 web UI tests passed), and `mission-unlisted-roots` `ce49816` alone (153 passed).
