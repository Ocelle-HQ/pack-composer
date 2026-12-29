# Data model

Nothing here is stored. All of it lives in the page's own state.

## List entry

| Field | From |
|---|---|
| pack: name, version, archive, digest, descriptor id | the index, as published; absent for an id in no index |
| asks for: descriptor id, name, range | the index's `depends_on`, shown only |
| held: pack id, version, registration state, revision, closure refusal | what Charter holds, matched as in the index table |
| wanted | whether it is the pack the person pressed |
| action | `leave` (held, not wanted) · `create` (not held) · `replace` (wanted and held) · `none` (in no index) |

Rules:

- Each descriptor id occurs once. The order is the index's.
- Another pack under the same id does not count as held; the action stays `create`, and the row says it.
- The action depends on what is held, never on a version or range.

## Run

| Field | Meaning |
|---|---|
| entries | the list's entries, copied at the press |
| to send | for each `create` or `replace`: source, digest, precondition; never changed afterwards |
| at | the position of the pack in hand, counted over the packs to send; a held pack has no number |
| in hand, per pack | the latest `RegistrationInHand` |
| stop asked for | set once |
| end | none while running · completed · refused · no answer · stopped |

## State of one pack in a run

```mermaid
stateDiagram-v2
    [*] --> held: action leave
    [*] --> notSentYet: action create or replace
    notSentYet --> sent: its turn
    sent --> registered: status says succeeded
    sent --> refused: request refused, or status says refused
    sent --> noAnswer: request unanswered, or status not readable
    notSentYet --> notSent: the run ended before its turn
```

Invariants:

1. At most one pack is `sent`.
2. A pack is `sent` only if every pack before it that was to be sent is `registered`.
3. After `refused`, `noAnswer` or a stop, no other pack becomes `sent`.
4. What is sent for a pack equals what was copied at the press.
