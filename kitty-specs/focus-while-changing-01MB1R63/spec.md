# Mission Specification: Focus while an activation is changed

**Mission Branch**: `claude/mission-focus-while-changing`
**Created**: 2026-12-29
**Status**: Ready
**Input**: "Changing an activation with the keyboard loses your place on the page". The issue is being filed on open-kitty/pack-composer; its number follows. The orchestrator's brief replaces the discovery interview: it states the fault, the limits and what is to be decided.

## Intent Summary

- **Actor**: a person who works with the keyboard, with or without a screen reader.
- **Trigger**: they press a button that changes, creates or deletes an activation.
- **Outcome**: they stay where they are on the page while Charter is asked, and after its answer they are on the same button or on what took its place.
- **Rule that always holds**: the page moves the focus only when the place it was in is gone, and at most once for each answer.

## Terms

- **Change**: any write the pages of activations offer: Select, Unselect, Exclude, Reactivate, applying a preset, saving the packs, Delete and Create.
- **Unavailable**: the button cannot be pressed now, because Charter is asked or because there is nothing to send.

## User Scenarios & Testing

### User Story 1 - The place is kept while Charter is asked (Priority: P1)

A person moves to "Exclude" in the fourth row and presses Enter.

**Why this priority**: today the focus falls to the body as soon as the request is sent. The next Tab starts at the top of the page, after every single change.

**Independent Test**: in Chromium, hold the answer back and look at the focused element.

**Acceptance Scenarios**:

1. **Given** the focus is on a button that makes a change, **When** it is pressed and Charter has not answered, **Then** the focus is still on it, it looks unavailable, and assistive technology is told that it is.
2. **Given** the same, **When** it is pressed again, **Then** nothing is sent and no confirmation opens.
3. **Given** "Delete" was confirmed, **When** the confirmation closes, **Then** the focus is on "Delete" while Charter is asked.

### User Story 2 - The place is kept after the answer (Priority: P1)

**Why this priority**: keeping it only until the answer would lose it a moment later.

**Independent Test**: as above, then let the answer in.

**Acceptance Scenarios**:

1. **Given** Charter refused or did not answer, **When** the page says so, **Then** the focus is on the button and it can be pressed again.
2. **Given** "Exclude" is done, **When** the page has read the activation again, **Then** the focus is on "Reactivate" of the same artefact; likewise for "Select" and "Unselect", both ways.
3. **Given** the list shows one state only, **When** the change takes the row out of it, **Then** the focus is on the artefact in the row that took its place, or in the new last row.
4. **Given** the same, **When** no row is left, **Then** the focus is on the section that says so.
5. **Given** the activation cannot be read again, so that the rows have no buttons, **When** the page shows that, **Then** the focus is on the artefact of the same row.
6. **Given** the packs are saved, so that there is nothing to save, **When** the page has read the activation again, **Then** the focus is on "Save packs", which is unavailable.

### User Story 3 - A person who moved on is left alone (Priority: P2)

**Independent Test**: move the focus while the answer is held back.

**Acceptance Scenarios**:

1. **Given** the person moved the focus to something else, **When** Charter answers, **Then** it stays there.

### Edge Cases

- A key that is held down: the button now stays, so the key would press it again and again, and each press would be a new change. It counts as one press.
- A second press just after a row has left the list: it changes no other artefact. Hence story 2.3 names the artefact and not its button.
- Another window: when the person comes back while Charter is still asked, the focus is where it was.
- A button without the focus is disabled as before.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | Kept while asked | As a person, I want the focus to stay on the button I pressed while Charter is asked. | High | Open | [fix] | no |
| FR-002 | Said and shown | As a person, I want to hear and see that the button is unavailable meanwhile. | High | Open | [fix] | no |
| FR-003 | Pressed once | As a person, I want a second press, or a key held down, to send nothing. | High | Open | [fix] | no |
| FR-004 | Kept after the answer | As a person, I want the focus on the same button after the answer, also when it now does the opposite or has nothing to send. | High | Open | [fix] | no |
| FR-005 | Handed on | As a person, I want the focus on what took the place of a row or a button that is gone, moved once. | High | Open | [fix] | no |
| FR-006 | Left alone | As a person, I want the focus to stay where I moved it. | High | Open | [ratchet] | yes, paired with FR-005 |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Red first | Every test of the fault fails on the unfixed code on the assertion it is about. Guards are each proved by a break. | Quality | High | Open |
| NFR-002 | Existing suites pass | All 233 web UI tests and all 20 host tests of the base pass unedited, and so do the tests of the open branches after a trial merge. | Reliability | High | Open |
| NFR-003 | Seen in a browser | In Chromium, in the light and the dark theme, each story is red on the unfixed code and green on the repaired one. | Quality | High | Open |
| NFR-004 | Accessible | axe finds nothing on a page that waits for Charter. | Accessibility | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | Activation pages only | Register is not touched. | Scope | High | Open |
| C-002 | One way to hand the focus on | The section frame that already takes the focus over is used, not doubled. | Product | High | Open |
| C-003 | Browser check outside the suite | The project has no browser runner until open-kitty/pack-composer#22. The check is kept as `research/browser-checks.patch`. This is an exception to PC-009, which only the operator grants: **asked on 2026-12-29, not answered yet**. | Governance | High | Open |
| C-004 | Documentation follows | `docs/architecture.md` changes in the commit that changes the behaviour. | Documentation | High | Open |

## Success Criteria

### Measurable Outcomes

- **SC-001**: The focus is on the body after 0 of 8 kinds of change (8 of 8 today). — [fix] · no-op passable: no
- **SC-002**: A key held down sends 1 request. — [fix] · no-op passable: no

## Assumptions

- What a done delete or create leads to, another page, is as before.
- The mission stands on `claude/mission-late-answers` and `claude/mission-focus-after-retry`, which are both not in `main` yet.
