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
| A 412 to a status read is taken for a refused registration | Older, not part of this; reported. Pull request 40 repairs it |
