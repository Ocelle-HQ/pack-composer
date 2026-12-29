# Research

## The fault in the code (`claude/no-false-replace` de9a94a)

- `RegistrationState`: the subscriber sets `inHand` with `stale` and calls `holdings.reload()` in the same step. Nothing sets `stale` back. `reread()` only reloads the holdings.
- `RegistrationStatusView` shows the notice and its button for as long as `h.stale`.
- `RegistrationPage`: the notice's button calls `state.reread()` directly, not `readAgain()`, so nothing would look after the focus.

## Why the state can be derived

- `submit` does nothing while the holdings are being read, and names no revision it does not know: it is reached only from holdings that were read.
- While a registration is followed, no button that reads the holdings is on the page: the notice belongs to a refused registration, and the other button to holdings that could not be read.
- So no reading is under way when a 412 comes, and the one started then asks Charter after the refusal.
- `charterResource` keeps the previous answer while it reads the same again, also when that answer was a refusal. So holdings that could not be read stay "not known" during the next reading, and the notice keeps its button.

## Tests that pinned the old notice

| Test in `pages/registration.spec.ts` | Change | Reason |
|---|---|---|
| "reads what Charter holds once more from the "Read it again" of a stale refusal" | the reading by the page itself fails first | It pressed the button after a reading that had succeeded. That button is the fault. The claim (one press, one reading) stays. |

## Decisions

- **Decision**: derive the state of the reading. **Alternatives**: clear `stale` when read (loses why nothing was registered); a counter of readings (nothing needs it, see above).
- **Decision**: a held pack whose revision could not be read counts as not read. **Rationale**: the page then sends nothing under that id, so there is nothing to decide on.
- **Decision**: take the first sentence of pull request 40, "What Charter holds under this id changed since this page read it". **Rationale**: it is true of a refused creation too, and the two branches then agree.

## Review of the plan (correctness lens, person lens): dispositions

The review found the derivation sound, also on `claude/8-parent-packs`, which rests its own words on the same reasoning.

| Finding | Disposition |
|---|---|
| "This page now shows what Charter holds" can be untrue: the offering may name a refused closure without its root | Folded: the notice says that the page has read again |
| "Charter's copy of this pack" is untrue when the page knew of none | Folded: the sentence of pull request 40 |
| "Look at it" has nothing to point at when a pack of one's own is no longer held | Folded: "check what it shows now" |
| SC-003 spoke of every way the button goes; the other button of the page sends focus to the main heading, as before | Folded: SC-003 names the notice's button |
| Tests missing: a refused creation, a pack the offering does not name, a refused preview, a second failure of another kind | Folded: T001 |
| `preconditionFor` already says when nothing would be sent | Folded |
| Use the names of pull request 40 for the focus | Folded |
| A screen reader may read the alert again when its words change | Left: each text is complete in itself. Not tried with a screen reader |
| A 412 to a status read is taken for a refused registration | Older. Charter's contract for that read knows no 412, so it cannot happen today; pull request 40 has the stricter line |

## Red first

`registration.spec.ts` on the unfixed code: 14 of 99 tests fail, each on the words of the notice. With only the first sentence changed, 10 still fail; these show the fault, the other 4 pin the new sentence and what must not change (the request and its button while nothing could be read). The assertions on the focus are not reached on the unfixed code, because the button never goes there. They fail when only the focus code is taken out.

The reviewer of WP01 repeated this and tried 18 changes to the new code. Tests failed for each.

## The built page in Chromium, two windows

One window replaces `foundation`, then the other does. A small server stands in for Charter: it compares `If-Match` with its revision and answers 412. Keys only; no running Charter was used.

| Step | Before | After |
|---|---|---|
| The page reads by itself | asks for the reading, with the button | says what happened, asks nothing |
| It has read; the row shows the new revision | still asks | says that it had changed, that nothing was registered, and that the page has read again |
| "Read it again" pressed there | the notice stays as it was | there is no such button |
| Register again | succeeds at the new revision | the same |
| The reading fails | asks, with the button | the same |
| The button pressed: while waiting, and after a second failure | notice, button and focus stay | the same |
| The button pressed: Charter answers | the notice still asks | the button goes; the focus is on the registration's heading; the page does not scroll |
| axe, in every step | `color-contrast` 1, `label-content-name-mismatch` 1 | the same two, neither in the notice |

## Trial merge with the open branches

Taken alone, each open branch merges as well with this change as without it, except `claude/8-parent-packs` (pull request 40): small conflicts in `registration-status.ts` and `registration.page.ts`. (`claude/6-drafts-open-edit-save` conflicts with the base already.)

All together, conflicts between the other branches resolved by hand in a throwaway tree: 15-axe-checks 4053d64, 16-test-gaps d9e075e, explorer-fixes f20b903, markdown-fixes e3292be, filter-and-dot-ids 4b4a608, 17-https-allowlist 6d630c9, mission-type-page 2a5e494, readable-links d8ed2f3, 5-graph-view 8560f95, 8-parent-packs f7efb04, refused-roots 211542f, filter-choices 788125b, delete-unreadable 62a703e, focus-after-retry b71230f, 6-drafts-open-edit-save 29293a9, unlisted-roots 02eb68a, narrow-top-bar 4030f36, enlarged-text d1b0b4c, dialog-fits de91d72, late-answers e34cf54, mission-focus-while-changing 06c5f8b.

| Check | Result |
|---|---|
| Web tests | 1494 of 1494 |
| Host tests | 39 of 39 |
| Browser checks | 154 passed, 19 skipped, 7 failed. The 7 are the known ones: six from 15-axe-checks with explorer-fixes over `activations/new`, one in `relations.spec.ts` with narrow-top-bar. |

## What pull request 40 needs

The same fault is there: its notice goes on asking too. `research/pull-request-40.patch` is this change on top of its head f7efb04. It applies there as it is, and gives what a merge gives once the two conflicts are resolved: 612 of 612 web tests pass.

- `afterStale` holds there by its own reasoning: its `heldSince` also counts on the reading that a refusal starts.
- The button of the notice goes through `readAgain(toStatus)`. The button after a missing answer shares that event; it stays, so its focus does (read in the code; no test there).
- Three of its tests expected the old notice after a reading that had succeeded: "says of a stale refusal of "Replace"" and ""Register"" in `registration.spec.ts`, and "since the list was shown, reads as a pack that changed…" in `registration-list.spec.ts`. The patch gives them the new words, and the last one no button.

## The same rule on the page of an activation

`stale-notice-goes` (its plan at c0e815f) has the same rule: the notice stays until Charter has answered a reading asked for after it was shown, also when its own button is pressed, and stays when the reading fails. It counts readings, because there one can be under way when the refusal comes, and because nothing is read by itself. Here neither is so.
