# Mission Specification: Load more after a change

**Mission Branch**: `claude/mission-load-more-after-change`
**Created**: 2026-12-29
**Status**: Draft
**Input**: "'Load more' is refused for ever once the activation has changed", open-kitty/pack-composer#74. The orchestrator's brief replaces the discovery interview: it states the bug, its cause, the expected behaviour, the limits and the proof wanted.

## Intent Summary

- **Actor**: a person who reads a long list of artefacts.
- **Trigger**: they press "Load more" after somebody changed the activation, or a pack it builds on.
- **Outcome**: the page says why it cannot go on from here and offers one button that does help: it reads the list again from its start.
- **Rule that always holds**: in the list of an activation, rows from before and after a change never stand together, and nothing is asked of Charter without a press.

## Terms

- **Place**: where a list stopped. Charter gives it with each page, and the page hands it back unread to get the next one. Charter calls it a cursor.
- **Refused place**: Charter answers that request with a 400 without a code.

## User Scenarios & Testing

### User Story 1 - Go on after a change (Priority: P1)

A person has 30 of 75 artefacts of an activation on screen. A colleague changes the activation. The person presses "Load more". The 30 artefacts stay. Below them stands a sentence that says that Charter does not continue the list from here and that the activation or one of its packs may have changed, then Charter's refusal and the button "Read the list again". They press it. Refusal and button stay while the list is read from its start. Then the rows are there anew, with the next ones below them, and "Load more" goes on from there.

**Why this priority**: today every further press gets the same refusal. Only "Read again" at the top of the page helps, and nothing says so.

**Independent Test**: open an activation with several pages, change it in Charter, press the button below the list until the list is complete.

**Acceptance Scenarios**:

1. **Given** a list with more to come, **When** Charter refuses the place, **Then** the rows stay, Charter's refusal is shown in its words, the page says that Charter does not continue the list from here and what may be the reason, and the one button below the list is "Read the list again".
2. **Given** that button, **When** it is pressed, **Then** Charter is asked for the start of the list, and the refused place is never sent again.
3. **Given** the list is being read again, **When** it is not in yet, **Then** the old rows, the refusal and the button with its focus stay, marked as being read again.
4. **Given** the list was read again, **When** it is shown, **Then** it holds as many rows as before and one page more, the focus is on the first of those, and "Load more" goes on from the new place.
5. **Given** the same, **Then** it holds only rows of the new reading.
6. **Given** an activation, **When** the new rows are in, **Then** what the page says elsewhere about the activation is read again too.
7. **Given** that Charter could not be reached for the new start, **When** the section is asked again and answers, **Then** the same holds, and until then the rest of the page stays as it was.

### User Story 2 - Go on after a failure (Priority: P1)

Charter cannot be reached when "Load more" is pressed, or refuses for another reason. The person asks again, and the list goes on where it stopped.

**Why this priority**: this works today and must stay.

**Independent Test**: stop Charter, press "Load more", start Charter, press the button below the list.

**Acceptance Scenarios**:

1. **Given** Charter could not be reached, **When** the button is pressed, **Then** the same place is asked for again and the rows are added.
2. **Given** a refusal that is not a refused place (another status, or a code), **When** the button is pressed, **Then** the same.

### Edge Cases

- The list changes again while it is read again: what came is shown, even if that is less than before; the person is told as before, and the button starts from the start once more. Each press is one attempt.
- A reading of the list stopped half-way for another reason: the page says nothing of a change, and the button asks for the rest.
- Charter refuses every place, for example because of a fault: each press is one attempt. It brings the list from its start, as far as Charter gives it in one page, and the refusal comes then or at the next "Load more". Nothing is asked for without a press.
- The place was refused for another reason than a change: what the page says is still true, and the button still helps.
- The filter is changed while the refusal is shown: the refusal goes, as today.
- The artefacts of a pack use the same list. Charter does not refuse a place there because of a change. If it refuses one for another reason, that place is of no use either: the same button, and no word of a change.
- The person has chosen packs in the Packs tab and not saved them, and the colleague changed the same packs: the choice starts anew, as with "Read again" at the top.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | Say what happened | As a person, I want to read below the list that Charter does not continue the list from here and what may be the reason, beside Charter's own words, and to hear it each time with a screen reader. | High | Open | [fix] | no |
| FR-002 | A way on that works | As a person, I want one button there that reads the list again from its start, so that I can go on. | High | Open | [fix] | no |
| FR-003 | Never mixed | As a person, I want the list of an activation to hold only rows of one state of it. | High | Open | [ratchet] | yes, paired with FR-002 |
| FR-004 | Other failures as today | As a person, I want "Load more" to go on where it stopped after any other failure. | High | Open | [ratchet] | yes, paired with FR-002 |
| FR-005 | The page around it | As a person, I want what the page says elsewhere about the activation to be read again with the list, so that both are of the same age. | Medium | Open | [fix] | no |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Red first | 100% of the tests for FR-001, FR-002 and FR-005 fail on the unfixed code on the assertion they are about. Tests that pass there are guards, each proved by a break. | Quality | High | Open |
| NFR-002 | No loop | 0 requests without a press after a refused place, and 0 further requests that carry a refused place. | Performance | High | Open |
| NFR-003 | Existing tests | 0 tests skipped or deleted. An expectation changes only where a refused place is meant to behave differently, each with its reason in the record. | Reliability | High | Open |
| NFR-004 | Works with the open changes | Merged with the open branches, 0 tests fail that do not fail without this branch, apart from expectations of NFR-003, which are listed. | Compatibility | High | Open |
| NFR-005 | Accessible | axe finds 0 new violations with the refusal on screen, in light and dark, and after a press of the button the focus is never on the body, unless the person dropped it. | Accessibility | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | No claim | The page does not say that the list has changed as a fact it knows, and does not read Charter's explanation to find out. | Product | High | Open |
| C-002 | One way to read again | The list is read again by the way that `claude/mission-list-keeps-pages` gives it, not by a second one. | Technical | High | Open |
| C-003 | Documentation follows | `docs/architecture.md` changes in the same commit. | Documentation | High | Open |
| C-004 | No new dependency | None is added. | Technical | High | Open |

## Success Criteria

### Measurable Outcomes

- **SC-001**: After a change, 1 press below the list reads it again, and further presses of "Load more" bring it to its end. Today no number of presses does. — [fix] · no-op passable: no
- **SC-002**: In 0 cases does the list of an activation hold rows from before and after a change. — [ratchet] · no-op passable: yes, paired with SC-001

## Not covered

- The list of a pack can hold rows from before and after a change of that pack. Charter goes on with such a list and says nothing, so the page cannot know. That is #79.
- A note about a write that came too late stays until it is dismissed, also after the page was read again. "Read again" does the same today. That is #80.
- That a list was read again is not said aloud. The focus then goes to a new row, to "Load more" or to the place after the list, and that is.

## Assumptions

- Charter's contract says that a client goes by the status and the code, never by the explanation. A 400 without a code is therefore all that the page knows of a refused place.
