# Mission Specification: The question before a deletion fits a small window

**Mission Branch**: `claude/mission-dialog-fits`
**Created**: 2026-12-29
**Status**: Implemented
**Input**: Upstream issue #64, "The question before deleting an activation does not fit a small window with enlarged text". Found by the mission enlarged-text, which left the dialog out.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read the question and answer it (Priority: P1)

A person who needs large text, or has a low window, presses Delete on an activation. They can read the whole question and reach both answers.

**Why this priority**: Today the dialog ends at 581 px in a window of 500 px and does not scroll. Most of Cancel, the safe answer, is out of reach (WCAG 2.2, 1.4.4 and 1.4.10).

**Independent Test**: Text at 200%, window 320 x 500, open `/activations/my-project`, press Delete. Reach the title, the text and both buttons with the wheel, by touch and with the keyboard.

**Acceptance Scenarios**:

1. **Given** a window in which the dialog does not fit, **When** it opens, **Then** no part of it is outside the window, and it scrolls from the title to the last button.
2. **Given** the same, **When** it opens, **Then** the title is on screen and the focus is on the title, with a visible mark for a person who uses the keyboard. The arrow keys scroll the dialog.
3. **Given** the same, **When** the person goes on with Tab or Shift+Tab, **Then** the focus goes round the controls of the dialog in both directions as before, and the one that has it is wholly on screen.
4. **Given** an open dialog and a person who uses the keyboard and has the focus on a button, **When** the window becomes smaller or the text larger, **Then** that button is still on screen, with the ring around it.
5. **Given** the same, **When** the person presses Enter on Cancel, or Delete, **Then** what happened before happens, and the focus goes where it went before.

---

### User Story 2 - A long id is shown in full (Priority: P1)

The question names the activation. A person with a long id sees all of it before they delete.

**Independent Test**: An id of 40 characters without a break, 320 px wide, at 100% and 200%.

**Acceptance Scenarios**:

1. **Given** an id of 40 characters, **When** the dialog opens at 320 px, at 100% or 200%, **Then** the id breaks onto more lines and nothing in the dialog is wider than the dialog.

---

### User Story 3 - Nothing changes where the dialog fits (Priority: P1)

**Independent Test**: Compare pictures before and after, and where the focus starts, at the normal text size.

**Acceptance Scenarios**:

1. **Given** a window in which the dialog and the id fit, **When** it opens, **Then** it has the same place, size and look as before, has no scroll bar, and the focus starts on the first control as before, which is Cancel.

### Edge Cases

- Where the dialog does not fit, the focus no longer starts on Cancel. That button is the last thing in the dialog on a narrow window: with the focus on it the question would be scrolled out of sight. Enter then does nothing until a button is chosen, which is the safe side.
- A window that becomes smaller while the title has the focus, or while a person uses the mouse: nothing scrolls by itself, so that a person who is reading keeps their place.
- The two lower corners of the dialog are drawn a trace differently (at most 5 of 255 in a colour, in some 40 pixels), because a part that can scroll cuts its corners itself. The eye does not see it.
- The dialog can show a switch above the buttons. Nothing uses it today; it was checked by hand by a reviewer.
- A window lower than one button: the button is as high as it is; it can be scrolled through.
- Escape does not close this dialog today, and a click beside it does not either. That stays.
- Not covered: a label of a button that is wider than the window. The labels are fixed words ("Delete", "Cancel") that fit 320 px at 200%.

## Requirements *(mandatory)*

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | It scrolls | As a person with a small window, I want the dialog to stay inside the window and to scroll, so that I reach the text and both buttons with the mouse, by touch and with the keyboard. | High | Open | [build] | no |
| FR-002 | The question comes first | As the same person, I want to meet the title first and to see where the focus is, so that I know what I am answering. | High | Open | [build] | no |
| FR-003 | Long ids break | As a person with a long id, I want to see all of it, so that I delete the right activation. | High | Open | [build] | no |
| FR-004 | Same where it fits | As everyone else, I want the dialog and the start of the focus as before where it fits. | High | Open | [ratchet] | yes; paired with FR-001 to FR-003 on the same dialog |
| FR-005 | Same keys | As a person who uses the keyboard, I want Escape, the limits of the focus and its return as before. | High | Open | [ratchet] | yes; paired with FR-002 |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Accessible | 0 axe violations with the dialog open, at 320 x 500 with text at 200% and at 1280 x 720 at 100%, in light and dark. | Accessibility | High | Open |
| NFR-002 | No regressions | 100% of the existing tests pass, none skipped, weakened or edited; no budget warning. | Quality | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | Small | The repair is in one product file. No new dependency. | Scope | High | Open |
| C-002 | Stands alone | The product change uses nothing that only pull request 22 brings; only its browser checks and their line in `docs/architecture.md` do. | Technical | High | Open |

## Success Criteria *(mandatory)*

- **SC-001**: At 320 x 500, 320 x 300 and 640 x 200 with text at 200%, the title, the text and both buttons can each be brought on screen by wheel, touch and keyboard (today Cancel cannot). - [build] · no-op passable: no
- **SC-002**: An id of 40 characters is inside the dialog at 320 px, at 100% and 200% (today up to 715 px wide). - [build] · no-op passable: no
- **SC-003**: At 100%, pictures of the open dialog at 320 x 640, 390 x 844, 768 x 1024 and 1280 x 720 are the same before and after, in light and dark, but for the trace at the two lower corners named above. - [ratchet] · no-op passable: yes; paired with SC-001

## Assumptions

- "Text at 200%" is measured by the size of the page's root text, as in the missions before. A browser whose own text size is 200% also stacks the buttons at 640 px; that is checked by hand.
- An id may break at any character where it has no better place, as the open branch of the mission enlarged-text does it on the pages.
