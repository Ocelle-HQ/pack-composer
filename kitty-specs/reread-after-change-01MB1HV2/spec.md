# Mission Specification: A change during a re-read is read again

**Mission Branch**: `claude/mission-reread-after-change`
**Created**: 2026-12-29
**Status**: Draft
**Input**: "A change made while the page is reading again leaves the old state on screen" (issue of open-kitty/pack-composer, being filed; the number follows). The orchestrator's brief replaces the discovery interview: it states the defect, the expected behaviour, the limits and the proof wanted.

## Intent Summary

- **Actor**: a person who changes something in Charter through the page.
- **Trigger**: the change is answered while the page is still reading the same thing, because "Read again" was pressed before or the page has just been opened, and Charter is slow.
- **Outcome**: the page reads once more after the change and shows that answer.
- **Rule that always holds**: an answer to a read that began before the latest request to read is never shown as the newest.

## Terms

- **Read**: one request to Charter for one thing, and its answer.
- **Request to read**: "Read again", "Try again", or what the page asks for itself after a change.
- **Refreshing**: the previous answer stays on screen, marked, while the same thing is read again.

## User Scenarios & Testing

### User Story 1 - See the change that was made (Priority: P1)

A person presses "Read again" on an activation. Charter is slow. They select an artefact, and Charter accepts it. When the reads have ended, the page shows the artefact as selected.

**Why this priority**: today the page says that the change is done and may show the state from before it. The next change is then refused as stale (412). Showing a state Charter no longer gives is the second costliest failure of the project charter.

**Independent Test**: hold back the answer to "Read again", make a change, let the answers come, and read the page.

**Acceptance Scenarios**:

1. **Given** a read under way, **When** a change is answered, **Then** a read that starts after the change follows, and its answer is shown.
2. **Given** the same, **When** the older read is answered first, **Then** its answer is not shown; what was on screen stays, marked as refreshing.
3. **Given** the first read of a page still under way, **When** a new read is asked for, **Then** the page keeps saying that it loads until the newer answer is in.
4. **Given** the change has been read, **When** the person makes the next change, **Then** it names the revision from the newest answer.

### User Story 2 - Press the button many times (Priority: P2)

A person presses "Read again" ten times because nothing seems to happen. Charter is not asked ten times at once.

**Why this priority**: the repair must not turn impatience into load on a Charter that is slow already.

**Independent Test**: ask ten times while a read is held back, and count the reads.

**Acceptance Scenarios**:

1. **Given** a read under way, **When** it is asked for ten more times, **Then** one more read follows, after the first is answered.

### Edge Cases

- The choice changes (another activation, another pack) while a read waits: the new choice is read at once and starts empty, and the waiting read is never sent.
- The older read fails: the newer one follows all the same.
- The request comes between the older answer and its display: it counts.
- The page is left while a read waits: the waiting read is never sent.
- Nothing is chosen yet: a request to read sends nothing.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | Every request leads to a read | As a person who made a change, I want the page to read after it, also when a read or the first load was under way. | High | Open | [fix] | no |
| FR-002 | Older answers are not shown | As a person, I want never to see an answer that is older than my latest request to read as the newest. | High | Open | [fix] | no |
| FR-003 | The previous answer stays | As a person, I want what I see to stay, marked as refreshing, until the newest answer is in. | High | Open | [ratchet] | yes, paired with FR-001 |
| FR-004 | One read at a time | As the operator of Charter, I want one thing to be read one read at a time, with at most one more waiting, however often the button is pressed. | High | Open | [ratchet] | yes, paired with FR-001 |
| FR-005 | Another choice starts empty | As a person, I want another choice to be read at once and to start from loading. | High | Open | [ratchet] | yes, paired with FR-001 |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Red first | 100% of the tests for FR-001 and FR-002 fail on the unfixed code on the assertion they are about. Tests that pass there are guards, each proved by a break. | Quality | High | Open |
| NFR-002 | Existing suites pass | All 77 web UI tests and all 20 host tests still pass unedited. | Reliability | High | Open |
| NFR-003 | Same number of requests | 0 more requests than before when nothing was under way; at most 1 more per read otherwise, plus what depends on its answer. | Performance | High | Open |
| NFR-004 | Merges with the open changes | The branch merges with the open pull request branches together with 0 conflicts of its own, and no test fails there that does not fail without it. | Compatibility | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | One place | The repair is in `charterResource` alone; none of its users changes. | Technical | High | Open |
| C-002 | Documentation follows | `docs/architecture.md` changes in the same commit. | Documentation | High | Open |
| C-003 | No new dependency | None is added. | Technical | High | Open |

## Success Criteria

### Measurable Outcomes

- **SC-001**: In 100% of the cases where a change is answered during a read, the page ends on an answer read after the change. — [fix] · no-op passable: no
- **SC-002**: Ten presses during one read lead to 1 more read, not 10. — [ratchet] · no-op passable: yes, paired with SC-001

## Assumptions

- A Charter that does not answer holds the next read back until the host gives up on it (60 seconds without traffic). The page shows that it is reading meanwhile.
- Out of scope: the paged lists (`pagedList`), which start anew at once already, and stopping a request on its way.
