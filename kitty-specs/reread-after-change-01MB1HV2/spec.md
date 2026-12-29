# Mission Specification: A change during a re-read is read again

**Mission Branch**: `claude/mission-reread-after-change`
**Created**: 2026-12-29
**Status**: Accepted
**Input**: "A change made while the page is reading again leaves the old state on screen" (open-kitty/pack-composer#51), and its other half, "Try again gives no sign that Pack Composer is asking again" (open-kitty/pack-composer#53), added by the orchestrator after the plan was reviewed. Two more of the same promise followed: "Presets of an activation fall back to loading on every Read again" (open-kitty/pack-composer#54), found here, and "a refused section offers no way to ask again" (open-kitty/pack-composer#55). A review found the last: the Presets tab says "Loading" for as long as the packs of the activation cannot be read (open-kitty/pack-composer#60). It sits in the lines #54 changes. With these the scope is closed. The orchestrator's brief replaces the discovery interview: it states the defect, the expected behaviour, the limits and the proof wanted.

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

### User Story 3 - Know that the page is asking again (Priority: P1)

A section says that Charter is unavailable. The person presses "Try again". The section says that it is reading again, also to a screen reader. Charter is still unavailable; the focus is still on "Try again".

**Why this priority**: nothing changes on screen today, so the person cannot tell whether the button did anything. Story 1 can make the wait longer, so it needs the sign.

**Independent Test**: show a section in each state, read it again, and look at what is shown, said and focused.

**Acceptance Scenarios**:

1. **Given** a section that is ready, empty, refused or unavailable, **When** it is read again, **Then** it says so above what it shows, until the answer is in.
2. **Given** several sections on one page, **When** all are read again at once, **Then** a screen reader hears it once.
3. **Given** the focus on "Try again", **When** the answer is again that Charter is unavailable, **Then** the focus is still there.

### User Story 4 - The presets stay while they are read again (Priority: P2)

A person looks at the Presets tab and presses "Read again". The presets stay on screen, marked as refreshing. Today they give way to "Loading" until they are read.

**Independent Test**: hold back the presets, read the activation again, and look at the tab.

**Acceptance Scenarios**:

1. **Given** the presets are shown, **When** the activation is read again and holds the same packs in the same order, **Then** they stay, marked as refreshing, and are read once.
2. **Given** the same, **When** the packs have become others, **Then** the presets of those are read from the start.

### User Story 5 - Ask again after a refusal (Priority: P2)

Charter refuses to show a pack because the token lacks a scope. The person gives the host another token and asks again from the section. Today they have to reload the browser page.

**Independent Test**: show a refused section, press its button, and look at what is asked and shown.

**Acceptance Scenarios**:

1. **Given** a refused section, **When** the person presses "Read it again", **Then** the page asks Charter once, and Charter's reason stays readable until the answer is in.
2. **Given** a refused section, **When** nobody presses anything, **Then** nothing is asked.
3. **Given** the focus on that button, **When** Charter refuses again, **Then** the focus is still there.

### User Story 6 - The presets say why they are not there (Priority: P2)

Charter refuses the packs of an activation, or cannot be reached for them. The Presets tab says why and offers to ask again. Today it says "Loading" without end.

**Independent Test**: refuse the packs, open the Presets tab, let Charter answer them, and press the button there.

**Acceptance Scenarios**:

1. **Given** the packs were refused or could not be read, **When** the person looks at Presets, **Then** the tab says why, and no presets are asked for.
2. **Given** the same, **When** the person presses the button there, **Then** the packs are read again, and once they are in, their presets.

### Edge Cases

- The choice changes (another activation, another pack) while a read waits: the new choice is read at once and starts empty, and the waiting read is never sent. The same when nothing is chosen any more.
- The older read fails: the newer one follows all the same.
- The request comes between the older answer and its display: it counts.
- The page is left while a read waits: the waiting read is never sent.
- Nothing is chosen yet: a request to read sends nothing.

## Requirements

The status column below is that of the planning. The outcome is in `acceptance-matrix.json` and [landing-review.md](landing-review.md).

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | Every request leads to a read | As a person who made a change, I want the page to read after it, also when a read or the first load was under way. | High | Open | [fix] | no |
| FR-002 | Older answers are not shown | As a person, I want never to see an answer that is older than my latest request to read as the newest. | High | Open | [fix] | no |
| FR-003 | The previous answer stays | As a person, I want what I see to stay, marked as refreshing, until the newest answer is in. | High | Open | [ratchet] | yes, paired with FR-001 |
| FR-004 | One read at a time | As the operator of Charter, I want the same thing to be read one read at a time, with at most one more waiting, however often the button is pressed. | High | Open | [ratchet] | yes, paired with FR-001 |
| FR-005 | Another choice starts empty | As a person, I want another choice to be read at once and to start from loading. | High | Open | [ratchet] | yes, paired with FR-001 |
| FR-006 | A new read is visible in every state | As a person, I want a section to say that it is read again, also when it is empty, refused or unavailable. | High | Open | [fix] | no |
| FR-007 | It is said once | As a person who uses a screen reader, I want to hear once that the page reads again, however many sections do. | High | Open | [fix] | no |
| FR-008 | The focus stays | As a person who uses the keyboard, I want the focus to stay on "Try again" when the answer is an error again. | High | Open | [ratchet] | yes, paired with FR-006 |
| FR-009 | Presets stay | As a person, I want the presets of an activation to stay on screen, marked as refreshing, while the same packs are read again, and to be read once. | Medium | Open | [fix] | no |
| FR-010 | A refusal can be asked about again | As a person, I want a refused section to offer to read it again. | Medium | Open | [fix] | no |
| FR-011 | The refusal is not talked over | As a person, I want Charter's reason to stay readable beside the button, and nothing to be asked without me. | Medium | Open | [ratchet] | yes, paired with FR-010 |
| FR-012 | Presets say why they are missing | As a person, I want the Presets tab to say why the packs could not be read, and to read them again when I ask there. | Medium | Open | [fix] | no |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Red first | 100% of the tests for FR-001, FR-002, FR-006, FR-007, FR-009, FR-010 and FR-012 fail on the unfixed code on the assertion they are about. Tests that pass there are guards, each proved by a break. | Quality | High | Open |
| NFR-002 | Existing suites pass | All 77 web UI tests and all 20 host tests still pass unedited. | Reliability | High | Open |
| NFR-003 | Same number of requests | 0 more requests than before when nothing was under way; at most 1 more per read otherwise. The presets of an activation are read once for one "Read again", not twice. | Performance | High | Open |
| NFR-004 | Merges with the open changes | The branch merges with the open pull request branches together with 0 conflicts of its own, and no test fails there that does not fail without it. | Compatibility | High | Open |
| NFR-005 | Accessible | axe finds nothing new on the pages that show the note, in light and dark. | Accessibility | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | Few places | The reads are repaired in `charterResource`, the sign and the button in the frame of the sections; no page changes but for one line that names what was refused on Presets, and in the states only the presets of an activation: for which packs they are read, and what stands there without packs. | Technical | High | Open |
| C-002 | Documentation follows | `docs/architecture.md` changes in the same commit. | Documentation | High | Open |
| C-003 | No new dependency | None is added. | Technical | High | Open |

## Success Criteria

### Measurable Outcomes

- **SC-001**: In 100% of the cases where a change is answered during a read, the page ends on an answer read after the change. — [fix] · no-op passable: no
- **SC-002**: Ten presses during one read lead to 1 more read, not 10. — [ratchet] · no-op passable: yes, paired with SC-001
- **SC-003**: In 4 of 4 states a section says that it is read again. — [fix] · no-op passable: no

## Assumptions

- A Charter that does not answer holds the next read back until the host gives up on it (60 seconds without traffic). The page shows that it is reading meanwhile.
- Someone who presses again during every read sees no new answer until they stop. If the older read succeeds and the newer one fails, the failure is shown: it is the newest answer.
- While the page reads after a change, another change still names the older revision, and Charter refuses it as stale. That is safe, and as before.
- Out of scope: the paged lists (`pagedList`), which start anew at once already, and stopping a request on its way. So a refused later page of a list loses its reason, its button and the focus while it is read again, as an unavailable one did before.
- A delay Charter names (`Retry-After`) for a read is shown nowhere: `main` does not read it, and the open branch that does shows it only for writes. The button therefore neither shows nor contradicts it. To show it beside the button is work for after that branch.
