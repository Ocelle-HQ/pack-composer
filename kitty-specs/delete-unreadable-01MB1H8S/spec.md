# Mission Specification: Delete an activation Charter cannot read

**Mission Branch**: `claude/mission-delete-unreadable`
**Created**: 2026-12-29
**Status**: Ready
**Input**: "An activation whose pack is gone cannot be deleted in Pack Composer" (issue of open-kitty/pack-composer, filed apart from this record; its number was not known when this was written). The orchestrator's brief replaces the discovery interview: it states the scope, the limits and the proof wanted.

## Intent Summary

- **Actor**: a person who keeps the activations of a Charter in order.
- **Trigger**: they open an activation that Charter refuses to read, because a pack it builds on is gone or its packs no longer compose, and want to remove it.
- **Outcome**: they can delete it, at the revision Charter's list gives and the page shows, after a confirmation that says what the page did and did not read.
- **Rule that always holds**: nothing is deleted without a revision the person was shown.

## Terms

- **Read of the activation**: Charter's answer to `GET /activations/{id}`, with the stored document and an entity tag.
- **Charter's list**: the answer to `GET /activations`: each activation whose document can be decoded, with its revision, and the ids of the others under `unreadable`. It looks at no pack.
- **Refused as unreadable**: Charter answered the read with `500` or `422`: it could not serve the activation.

## What Charter answers

Measured on `service-v0.1.0-rc.10`; [research.md](research.md) has the answers.

- With a pack gone, a dependency gone or a dependency out of range, the read is `500` with three different codes. The list still gives the revision.
- `DELETE` with that revision, quoted, as `If-Match` answers `204`. With another revision it answers `412`, also when the activation is gone.
- `DELETE` with the entity tag of an earlier read answers `412` once the closure cannot be read.
- A stored document that cannot be decoded is in `unreadable`, has no revision, and its read is `500` too.

## User Scenarios & Testing

### User Story 1 - Delete what Charter cannot read (Priority: P1)

A person opens an activation whose pack is gone. The page says that Charter refused to read it and that Charter's list still holds it, and shows the revision of the list. They press "Delete", read what will happen, confirm, and arrive at the list of activations, without it.

**Why this priority**: today the button stays disabled without a word, and the activation cannot be removed in Pack Composer at all.

**Independent Test**: refuse the read, answer the list with the activation, delete, and look at what is sent.

**Acceptance Scenarios**:

1. **Given** Charter refuses to read the activation and lists it with a revision, **When** the page is shown, **Then** it shows that revision and "Delete" can be used.
2. **Given** that page, **When** the person confirms, **Then** Charter is asked once to delete the activation at exactly the revision shown, and the page goes to the list of activations.
3. **Given** that page, **When** the confirmation is open, **Then** it says that Charter did not read the activation, that the revision comes from Charter's list, and which revision it is.
4. **Given** that page, **When** the person cancels, **Then** nothing is sent.
5. **Given** that page, **When** they look at the other sections, **Then** no other change is offered.

### User Story 2 - It changed in the meantime (Priority: P1)

Someone else saves or removes the activation between the person's look and their confirmation.

**Why this priority**: changing something the person did not see is the costliest failure of the project charter.

**Independent Test**: refuse the delete with `412` and look at what is sent and said.

**Acceptance Scenarios**:

1. **Given** Charter answers `412`, **When** the person has confirmed, **Then** the page says that nothing was deleted because the activation is no longer at the revision of the list, and offers to read again. It sends no second delete.
2. **Given** that message, **When** they read again, **Then** the activation and the list are read again, and the page shows what is true now: the new revision, the readable activation, or that it is gone.
3. **Given** the list gives another revision while the confirmation is open, **When** the person confirms, **Then** the revision the confirmation showed is sent, and no other.

### User Story 3 - Know why it cannot be deleted (Priority: P2)

Charter lists the activation as unreadable. (The contract always gives a listed activation a revision; one without is treated alike.)

**Independent Test**: answer the list so and read the page.

**Acceptance Scenarios**:

1. **Given** the activation is in `unreadable`, or listed without a revision, **When** the page is shown, **Then** it says that there is no revision to delete it at and that it stays stored as it is, and "Delete" cannot be used.
2. **Given** the list does not hold the activation, **When** the page is shown, **Then** it says so and "Delete" cannot be used.
3. **Given** the list is refused or cannot be had, **When** the page is shown, **Then** it says which and why, and "Delete" cannot be used.

### Edge Cases

- `401`, `403`, `404`, `503` or no answer to the read: the list is not asked and nothing changes against today.
- The pack comes back: the next read succeeds and the page is that of a readable activation, with its entity tag.
- The pack goes after the page read the activation: the entity tag no longer matches, Charter answers `412` as today, and reading again leads to this path.
- The address changes to another activation while the confirmation is open: nothing is deleted. Two activations with the same content have the same revision, so Charter would not notice.
- The delete is answered after the address changed to another activation: the page of the other one says nothing of it and stays.
- The answer to the delete never comes, or is a `500`: as today, the page says so and reads again.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | Delete at the list's revision | As a person, I want to delete an activation Charter refuses as unreadable, at the revision Charter's list gives. | High | Open | [fix] | no |
| FR-002 | True words | As a person, I want the page and the confirmation to say that the activation was not read and where the revision comes from, and to show it. | High | Open | [fix] | no |
| FR-003 | Changed meanwhile | As a person, I want nothing deleted when the activation is no longer at that revision, and to be told so and read again. | High | Open | [fix] | no |
| FR-004 | Only the revision shown | As a person, I want exactly the revision of the confirmation to be sent, for the activation it named. | High | Open | [fix] | no |
| FR-005 | Say why not | As a person, I want to be told what happens to an activation that has no revision in the list. | Medium | Open | [fix] | no |
| FR-006 | Only when it applies | As a person, I want this offered only when Charter refused the activation as unreadable. | High | Open | [ratchet] | yes, paired with FR-001 |
| FR-007 | Readable activations as before | As a person, I want a readable activation to behave exactly as today. | High | Open | [ratchet] | yes, paired with FR-001 |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Red first | 100% of the tests of FR-001 to FR-005 fail on the unfixed code on the assertion they are about. Those of FR-006 and FR-007 are guards, each proved by a break. | Quality | High | Open |
| NFR-002 | Existing suites pass | All 77 web UI tests and all 20 host tests pass unedited. | Reliability | High | Open |
| NFR-003 | Merges with the open changes | The branch merges with the 11 open pull request branches with 0 conflicts of its own, and no test fails there that does not fail without it. | Compatibility | High | Open |
| NFR-004 | Seen with a real Charter | In Chromium against the released Charter, an activation is deleted in each of the 3 cases, and a stale revision deletes nothing. | Quality | High | Open |
| NFR-005 | Accessible | axe finds 0 new violations on the page and its confirmation in this state, in light and dark. | Accessibility | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | Always a precondition | `If-Match: *` is never sent, nor a delete without `If-Match`. | Product | High | Open |
| C-002 | No list of codes | The path is chosen by the status of the answer and by what the list holds, not by Charter's codes. | Product | High | Open |
| C-003 | Deleting only | No repair by saving over other packs. Charter does not give the stored document here, so its selections would be lost unseen. | Scope | High | Open |
| C-004 | Documentation follows | `docs/architecture.md` and `README.md` change in the commit that changes the behaviour. | Documentation | High | Open |

## Success Criteria

### Measurable Outcomes

- **SC-001**: In 3 of 3 cases in which the packs of an activation do not compose, it can be deleted in Pack Composer (0 of 3 today). — [fix] · no-op passable: no
- **SC-002**: 0 deletes are sent without a revision the confirmation showed. — [ratchet] · no-op passable: yes, paired with SC-001

## Assumptions

- The list is asked only after the read was refused as unreadable, so a readable activation costs no further request.
- `internal_error` and `stale_input` are a `500` too and may pass. Offering the delete then is safe: the revision is Charter's, and the person confirms. The page says that Charter refused to read, not that it never can, nor why in words of its own.
- The page of all activations stays as it is.
