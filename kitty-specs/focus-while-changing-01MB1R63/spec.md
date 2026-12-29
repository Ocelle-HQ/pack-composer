# Mission Specification: Focus while an activation is changed

**Mission Branch**: `claude/mission-focus-while-changing`
**Created**: 2026-12-29
**Status**: Ready
**Input**: "Changing an activation with the keyboard loses your place on the page" (open-kitty/pack-composer#65), and the same loss on the notice that tells how a change ended (open-kitty/pack-composer#66), found on the way and taken in by the orchestrator. The orchestrator's brief replaces the discovery interview: it states the fault, the limits and what is to be decided.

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

**Why this priority**: today the focus falls to the body as soon as the request is sent. Enter does nothing more, and what is announced is the page, not the button. Where the next Tab goes is up to the browser: Chromium goes on from where the button was, but past the rest of the row.

**Independent Test**: in Chromium, hold the answer back and look at the focused element.

**Acceptance Scenarios**:

1. **Given** the focus is on a button that makes a change, **When** it is pressed and Charter has not answered, **Then** the focus is still on it, it looks unavailable, and assistive technology is told that it is.
2. **Given** the same, **When** it is pressed again, **Then** nothing is sent and no confirmation opens. This holds until the page has read again what the change was made from.
3. **Given** "Delete" was confirmed, **When** the confirmation closes, **Then** the focus is on "Delete" while Charter is asked.

### User Story 2 - The place is kept after the answer (Priority: P1)

**Why this priority**: keeping it only until the answer would lose it a moment later.

**Independent Test**: as above, then let the answer in.

**Acceptance Scenarios**:

1. **Given** Charter refused or did not answer, **When** the page says so, **Then** the focus is on the button and it can be pressed again.
2. **Given** "Exclude" is done, **When** the page has read the activation again, **Then** the focus is on "Reactivate" of the same artefact; likewise for "Select" and "Unselect", both ways.
3. **Given** the list shows one state only, **When** the change takes the row out of it, **Then** the focus is on the artefact in the row that took its place, or in the new last row. It is in sight, also when the list is wider than the screen.
4. **Given** the same, **When** no row is left, **Then** the focus is on the section that says so.
5. **Given** the activation cannot be read again, so that the rows have no buttons, **When** the page shows that, **Then** the focus is on the artefact of the same row.
6. **Given** the packs are saved, so that there is nothing to save, **When** the page has read the activation again, **Then** the focus is on "Save packs", which is unavailable.

### User Story 3 - The notice is closed (Priority: P2)

**Why this priority**: "Dismiss" and "Read it again" are the next step after a change, and they lose the focus with the notice (#66).

**Independent Test**: press each with Enter and look at the focused element.

**Acceptance Scenarios**:

1. **Given** the focus is on "Dismiss" or "Read it again" in the notice, **When** it is pressed, **Then** the notice is gone and the focus is on the chosen tab, the first control below it.

### User Story 4 - A person who moved on is left alone (Priority: P2)

**Independent Test**: move the focus while the answer is held back.

**Acceptance Scenarios**:

1. **Given** the person moved the focus to something else, **When** Charter answers, **Then** it stays there.

### Edge Cases

- A key that is held down: the button now stays, so the key would press it again and again, and each press would be a new change. It counts as one press. So does the space bar that is pressed while Charter is asked and released after the answer: it does nothing.
- A second press just after a row has left the list: it opens the page of the artefact that has the focus, and changes nothing. Hence story 2.3 names the artefact and not its button.
- A row that came with "Load more": after every change the list starts again with its first page, as before this mission (a known limit, open-kitty/pack-composer#72), so the focus goes to the last row that is left.
- The activation cannot be read after "Save packs": the section of the packs is removed and the focus is lost. See the plan's known limits.
- Another window: when the person comes back while Charter is still asked, the focus is where it was.
- A button without the focus is disabled as before.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | Kept while asked | As a person, I want the focus to stay on the button I pressed while Charter is asked. | High | Met | [fix] | no |
| FR-002 | Said and shown | As a person, I want to hear and see that the button is unavailable meanwhile. | High | Met | [fix] | no |
| FR-003 | Pressed once | As a person, I want a second press, or a key held down, to send nothing. | High | Met | [ratchet] | yes: today the lost focus prevents it, so it is paired with FR-001 |
| FR-004 | Kept after the answer | As a person, I want the focus on the same button after the answer, also when it now does the opposite or has nothing to send. | High | Met | [fix] | no |
| FR-005 | Handed on | As a person, I want the focus on what took the place of a row or a button that is gone, moved once. | High | Met | [fix] | no |
| FR-006 | Left alone | As a person, I want the focus to stay where I moved it. | High | Met | [ratchet] | yes, paired with FR-005 and FR-007 |
| FR-007 | The notice hands it on | As a person, I want the focus on the chosen tab when I close the notice. | Medium | Met | [fix] | no |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Red first | Every test of the fault fails on the unfixed code on the assertion it is about. Guards are each proved by a break. | Quality | High | Met |
| NFR-002 | Existing suites pass | All web UI tests (234) and all 20 host tests of the base pass unedited, and so do the tests of the open branches after a trial merge. | Reliability | High | Met |
| NFR-003 | Seen in a browser | In Chromium, in the light and the dark theme, each story is red on the unfixed code and green on the repaired one. | Quality | High | Met |
| NFR-004 | Accessible | axe finds nothing on a page that waits for Charter. | Accessibility | High | Met |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | Activation pages only | Register is not touched. | Scope | High | Met |
| C-002 | One way to hand the focus on | The section frame that already takes the focus over is used, not doubled. | Product | High | Met |
| C-003 | Browser check outside the suite | The project has no browser runner until open-kitty/pack-composer#22. The check is kept as `research/browser-checks.patch`. This is an exception to PC-009, which only the operator grants. It was asked on 2026-12-29 and **granted the same day**, for open-kitty/pack-composer#65 and #66; the orchestrator passed the answer on. The check is added to the project once #22 is merged. | Governance | High | Granted |
| C-004 | Documentation follows | `docs/architecture.md` changes in the commit that changes the behaviour. | Documentation | High | Met |

## Success Criteria

### Measurable Outcomes

- **SC-001**: While Charter is asked, and after an answer that leaves the person on the page, the focus is on the body for 0 of 8 kinds of change (8 of 8 today), apart from the edge case above. — [fix] · no-op passable: no
- **SC-002**: A key held down sends 1 request. — [ratchet] · no-op passable: yes, paired with SC-001

## Assumptions

- A done delete or create leads to another page. Where the focus is there is as before: on the body, as after every change of page.
- The mission stands on `claude/mission-late-answers` and `claude/mission-focus-after-retry`, which are both not in `main` yet.
