# Mission Specification: The notice about an unknown outcome can be closed

**Mission Branch**: `claude/mission-close-unknown-notice`
**Created**: 2026-12-29
**Status**: Draft
**Input**: "The notice that a change may not have happened cannot be closed". The orchestrator's brief replaces the discovery interview: it states the bug, its cause, the expected behaviour, the limits and the proof wanted. Filed as open-kitty/pack-composer#85.

## Intent Summary

- **Actor**: a person who changes an activation while Charter does not answer.
- **Trigger**: the page says that it is not known whether the change happened. They read the activation again and see how it stands.
- **Outcome**: they close the notice, as they close every other one.
- **Rule that always holds**: the notice never goes by itself. Only the person knows whether they have looked.

## Terms

- **Notice**: what the page of an activation says about how the last change ended: done, refused, or not known.
- **Unknown outcome**: "Charter could not be reached, so it is not known whether the write happened. Read the activation again before deciding."

## User Scenarios & Testing

### User Story 1 - Close the notice (Priority: P1)

A person presses Exclude while Charter is stopped. The page says that it is not known whether the change happened. They start Charter and press "Read again". The new state is shown. They press "Dismiss", and the notice is gone.

**Why this priority**: today it stays beside the new state until another change or until the page is left.

**Independent Test**: cause the unknown outcome, press "Dismiss", look for the notice.

**Acceptance Scenarios**:

1. **Given** an unknown outcome, **When** the activation is read again, **Then** the notice is still there, with "Dismiss".
2. **Given** the same, **When** "Dismiss" is pressed, **Then** the notice is gone, and nothing is sent to Charter.
3. **Given** the focus on "Dismiss", **When** it is pressed with the keyboard, **Then** the focus is on the chosen tab, as with the other notices.
4. **Given** an activation that Charter refuses to read, **When** the answer to its deletion never comes, **Then** that notice can be closed too.

### Edge Cases

- The page is 320 pixels wide, or its text is at 200%: the button is there in full and works.
- The notice is closed before Charter is back: it goes. The sections still say that Charter cannot be reached.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | Dismiss | As a person, I want to close the notice about an unknown outcome with the same "Dismiss" as the other notices. | High | Open | [build] | no |
| FR-002 | Not by itself | As a person, I want the notice to stay until I close it, make another change or go to another activation, as today. | High | Open | [ratchet] | yes, paired with FR-001 |
| FR-003 | The focus | As a person who uses the keyboard, I want the focus to go where it goes when I close the other notices. | High | Open | [build] | no |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Red first | 100% of the tests for FR-001 and FR-003 fail on the unfixed code because "Dismiss" is not there. | Quality | High | Open |
| NFR-002 | Existing suites pass | 0 tests of the base are removed or weakened, and all pass. | Reliability | High | Open |
| NFR-003 | Narrow and enlarged | At 320 CSS pixels and with text at 200% the button lies fully inside the page and closes the notice. | Accessibility | High | Open |
| NFR-004 | axe | 0 findings that the page does not have without this change. | Accessibility | High | Open |
| NFR-005 | Works with the open changes | Merged with the branches of the open pull requests, which `landing-review.md` names, 0 tests fail that do not fail without this branch. | Compatibility | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | The words stay | The sentence of the notice does not change. | Scope | High | Open |
| C-002 | Other pages are not touched | What Register and the creation of an activation show is looked at and reported, not changed. | Scope | High | Open |
| C-003 | Documentation follows | `docs/architecture.md` changes in the same commit. | Documentation | High | Open |

## Success Criteria

### Measurable Outcomes

- **SC-001**: 1 press closes the notice about an unknown outcome. Reading again closes it in 0 cases. — [build] · no-op passable: no

## Assumptions

- "The same Dismiss" means the same word, look and place as at a refused change, below the message.
