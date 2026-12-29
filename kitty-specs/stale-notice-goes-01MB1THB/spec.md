# Mission Specification: The notice about an old state goes

**Mission Branch**: `claude/mission-stale-notice-goes`
**Created**: 2026-12-29
**Status**: Draft
**Input**: "The notice about an old state stays after 'Read again'". The orchestrator's brief replaces the discovery interview: it states the bug, its cause, the expected behaviour, what the plan must decide, the limits and the proof wanted. Filed as open-kitty/pack-composer#80.

## Intent Summary

- **Actor**: a person who changes an activation that somebody else, or they themselves in another window, changed meanwhile.
- **Trigger**: Charter refuses the change, the page asks them to read the activation again, and they do so.
- **Outcome**: with the new state on screen, the page no longer says that it shows an old one.
- **Rule that always holds**: the notice goes only when its request is met. No other notice goes by reading again.

## Terms

- **Stale notice**: "The activation changed since this page read it. Nothing was written. Read it again, then decide." For a delete at the revision of Charter's list: "The activation is no longer at the revision Charter's list gave. Nothing was deleted. Read it again, then decide."
- **Read again**: Charter was asked for the activation after the notice was shown, and has answered with it.

## User Scenarios & Testing

### User Story 1 - Read again at the top (Priority: P1)

A person has an activation open in two windows. They change it in one. In the other they press Exclude on an artefact. The page says that the activation changed and that nothing was written. They press "Read again" at the top. The new state comes, and the notice is gone.

**Why this priority**: today the notice stays beside the new state and says that it is old. The person cannot tell whether to trust the page.

**Independent Test**: cause the refusal, press "Read again", look for the notice.

**Acceptance Scenarios**:

1. **Given** a stale notice, **When** "Read again" is pressed and Charter answers, **Then** the notice is gone and the next change names the new revision.
2. **Given** the same, **When** Charter has not answered yet, **Then** the notice is still there.
3. **Given** the same, **When** the activation cannot be read, **Then** the notice stays; it goes once a later reading succeeds.
4. **Given** the focus on "Read again", **When** the notice goes, **Then** the focus is still there.

### User Story 2 - Read it again in the notice (Priority: P1)

The person presses the button in the notice instead. The same happens.

**Why this priority**: two buttons that do the same must not differ in what they leave behind. Today this one takes the notice away at once, also when the activation then cannot be read.

**Independent Test**: as story 1, with the other button.

**Acceptance Scenarios**:

1. **Given** a stale notice, **When** its button is pressed, **Then** notice and button stay until Charter answers, and go then.
2. **Given** the same, **When** the activation cannot be read, **Then** the notice, its button and the focus on it stay.
3. **Given** the focus on that button, **When** the notice goes, **Then** the focus is on the chosen tab, as when any notice is closed.

### User Story 3 - Other notices stay (Priority: P1)

The page says that a change is done, or was refused for another reason, or that it is not known whether it happened. The person presses "Read again". The notice stays until they dismiss it or make another change.

**Why this priority**: this works today. What was applied or refused is not made untrue by a new reading.

**Independent Test**: cause each of the three, press "Read again", look for the notice.

**Acceptance Scenarios**:

1. **Given** any of these three notices, **When** the activation is read again, **Then** the notice is still there.

### Edge Cases

- The activation is at the same revision when it is read again, for example because the other change was taken back: the notice goes. What it asked for is done.
- A reading was already under way when the change was refused: its answer can be older than the refusal, so the notice stays until the next one.
- The person makes another change while the activation is being read again, still from the old state: the first notice goes with the answer. If the second change is refused as well, that is told anew and stays until the next reading.
- The refusal came while another activation was on screen: the person is told when they come back, although the page reads the activation at that moment. The notice goes with the next reading.
- Charter refuses to read the activation, and a delete at the revision of Charter's list was stale: the notice goes when the list has been read again, because the revision comes from there, or when the activation can be read after all.
- A section reads the activation again after a failure ("Try again" under Document): the same rule. The focus goes to that section, as without a notice.
- The confirmation of a delete is open when the notice goes: the focus stays in it.
- Another button reads the activation again, such as the one of `claude/mission-load-more-after-change`: the same rule.
- The page reads the activation again by itself after a change: the notice of that change has taken the place of the stale one by then.
- The rest of the page (the counts, the list of artefacts) is answered a moment earlier or later than the activation, or fails: that has no influence. Each part says itself how it stands.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | Gone when read again | As a person, I want the stale notice to go once the activation has been read again, by whichever button. | High | Open | [fix] | no |
| FR-002 | Stays until then | As a person, I want the stale notice to stay while the activation is being read, and when it cannot be read. | High | Open | [fix] | no |
| FR-003 | Others stay | As a person, I want every other notice to stay when I read the activation again. | High | Open | [ratchet] | yes, paired with FR-001 |
| FR-004 | The focus | As a person who uses the keyboard, I want the focus to stay on the button I pressed, and to be on the chosen tab when that button goes with the notice. | High | Open | [fix] | no |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Red first | 100% of the tests for FR-001 and FR-002 fail on the unfixed code on the assertion they are about. Tests that pass there are guards, each proved by a break. | Quality | High | Open |
| NFR-002 | Existing suites pass | All web UI tests of the base (284) and all host tests still pass unedited. | Reliability | High | Open |
| NFR-003 | No more requests | 0 more requests to Charter than before. | Performance | High | Open |
| NFR-004 | Works with the open changes | Merged with the open branches, 0 tests fail that do not fail without this branch, and each conflict is resolved by keeping both sides. | Compatibility | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | One rule | The rule hangs on the reading, not on a button, so that no button has to know of it. | Technical | High | Open |
| C-002 | Register is not touched | Its notice has the same fault. That is reported, not repaired here. | Scope | High | Open |
| C-003 | Documentation follows | `docs/architecture.md` changes in the same commit. | Documentation | High | Open |
| C-004 | No new dependency | None is added. | Technical | High | Open |

## Success Criteria

### Measurable Outcomes

- **SC-001**: After a stale refusal, 1 press of either button and an answer from Charter leave 0 stale notices on the page. — [fix] · no-op passable: no
- **SC-002**: In 0 cases does a stale notice go without the activation, or the list its revision came from, having been read again. — [fix] · no-op passable: no

## Assumptions

- The words of the notices do not change.
- Leaving the activation takes its notice away, as today.
