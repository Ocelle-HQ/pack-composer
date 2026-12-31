# Mission Specification: Register's notice stops asking for what is done

**Mission Branch**: `claude/mission-register-stale-notice`
**Created**: 2026-12-29
**Status**: Draft
**Input**: Upstream issue #81: "Register keeps saying that the page is old after it was read again." The orchestrator's brief replaces the discovery interview: it states the bug, its cause, the expected behaviour and what the plan must decide.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - The page does not ask for what is done (Priority: P1)

A person has Register open in two windows. They replace a pack in one, then the same pack in the other. Charter refuses the second registration, because its copy changed. The page reads by itself what Charter holds now. It then says that nothing was registered and why, that it has read again, and that the person can check what it shows and decide.

**Why this priority**: today the page keeps saying "Read what Charter holds, then decide" beside the new state. The person cannot tell whether to trust the table, and pressing the button changes nothing.

**Independent Test**: have Charter refuse a registration with 412, let the page read again, and read the notice.

**Acceptance Scenarios**:

1. **Given** Charter refused a registration because its copy changed, **When** the page has read again what Charter holds, **Then** the notice asks for no reading and has no button, says that nothing was registered and why, and says that the page has read again.
2. **Given** the same refusal, **When** the page is still reading, **Then** the notice says what happened and asks for nothing, and the page says that it is reading.
3. **Given** the notice of scenario 1, **When** the person registers again, **Then** the request names the revision that the page shows now.
4. **Given** the same refusal, now or once the page has read again, **When** the person looks for Charter's own words, **Then** its refusal is shown as it came.

---

### User Story 2 - A failed reading can be asked for again (Priority: P1)

The same refusal comes, but what Charter holds cannot be read. The notice asks for it and has its button. The person presses it, and Charter answers this time.

**Why this priority**: without the button in this case, nothing in the notice would say what is missing.

**Independent Test**: refuse the registration, let the reading fail, press the button, once with a further failure and once with an answer.

**Acceptance Scenarios**:

1. **Given** the refusal, **When** what Charter holds cannot be read, **Then** the notice asks to read it and has the button.
2. **Given** scenario 1, **When** the person presses the button, **Then** notice and button stay until Charter answers. If the reading fails again, both stay, and so does the focus.
3. **Given** scenario 1 with the focus on the button, **When** the reading succeeds, **Then** the button goes and the focus is on the heading of the registration, without scrolling. Focus that is elsewhere stays there.
4. **Given** scenario 1, **When** the other button of the page that reads what Charter holds is pressed and Charter answers, **Then** the notice is as in story 1, scenario 1.

### Edge Cases

- Charter lists the pack, but the pack itself cannot be read: the page has no revision for it and would send nothing. The notice asks for the reading and keeps its button.
- Charter no longer holds the pack: that was read, so the notice says that the page has read again.
- The page knew of no pack under the id, and somebody registered one meanwhile: the same. The notice must fit this too: it cannot speak of a copy that changed, because the page knew of none.
- Charter holds a pack that its offering does not name (a refused closure without a root): the page still does not know of it after reading. The notice must not claim that the page shows what Charter holds, only that it has read.
- The registration was accepted first and refused with 412 later: the same as a refusal of the request.
- A preview is refused with 412: the same. Nothing was registered then either.
- Any other refusal has no such notice, as before.

## Requirements *(mandatory)*

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | Ask only for what is not done | As an operator, I want the notice to stop asking for a reading once what Charter holds was read again, by whichever way, so that I can trust what the page shows. | High | Open | [build] | no |
| FR-002 | What happened stays readable | As an operator, I want to read that nothing was registered, why, and that the page has read again, so that I can check what it shows and decide. | High | Open | [build] | no |
| FR-003 | A failed reading keeps the request | As an operator, I want the request and its button to stay while what Charter holds, or the pack in question, could not be read, so that I can ask again. | High | Open | [ratchet] | yes; paired with FR-001 on the same page |
| FR-004 | Nothing asked while reading | As an operator, I want the notice not to ask for the reading that the page is doing by itself. | Medium | Open | [build] | no |
| FR-005 | Focus is kept | As a keyboard user, I want the focus on the heading of the registration when the button I pressed goes, so that I do not start at the top of the page. | High | Open | [build] | no |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Accessible | 0 new axe violations on the page in each of the three states of the notice. | Accessibility | High | Open |
| NFR-002 | No regressions | 100% of the web UI and host tests pass. A test that pinned the old notice changes only with its reason in research.md. | Quality | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | Never retried | Nothing is sent to Charter again by itself, and no reading is added. | Architecture | High | Open |
| C-002 | Small diff | Pull request 40 rewrites the same places: only the lines this needs change. | Scope | High | Open |

## Success Criteria *(mandatory)*

- **SC-001**: After a 412 and a reading that succeeded, 0 sentences and 0 buttons in the notice ask for that reading. - [build] · no-op passable: no
- **SC-002**: In each state of the notice, the person can read that nothing was registered, and why. - [build] · no-op passable: no
- **SC-003**: After a press of the notice's button, the focus is on the top of the page in 0 of the ways Charter can answer. - [build] · no-op passable: no

## Assumptions

- The mission `stale-notice-goes` repairs the same fault on the page of an activation. The rule is the same: a notice asks until what it asks for is done, and keeps asking when the reading fails. There the notice goes as a whole and can be dismissed. Here what happened stays, because the registration in hand stays on the page until the next one.
- The page keeps reading what Charter holds by itself after a 412.
