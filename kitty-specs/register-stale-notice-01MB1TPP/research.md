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
- **Decision**: keep the first wording as it is. **Rationale**: pull request 40 changes its first sentence; one changed line merges easily.
