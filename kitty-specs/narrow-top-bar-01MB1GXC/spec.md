# Mission Specification: The top bar and the tabs fit a narrow screen

**Mission Branch**: `claude/mission-narrow-top-bar`
**Created**: 2026-12-29
**Status**: Implemented and reviewed
**Input**: Upstream issues #43 (the top bar is too wide for a phone), #48 (the row of tabs of an activation is too wide for a phone) and #49 (in a low window the bar hides the element that has the focus). #48 and #49 were found while #43 was measured and were added to this mission by the orchestrator.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Use Pack Composer on a phone (Priority: P1)

A person opens Pack Composer on a phone, or enlarges the page on a computer until it is as narrow. The page stays still sideways, and everything in the bar is on screen: the name, the four pages, the connection status and the theme choice.

**Why this priority**: Today the bar needs 615 px. Every page scrolls sideways below that, and the status, which says whether Charter answers, starts off screen.

**Independent Test**: Open the pages at 320, 390 and 600 px and compare the right edge of everything in the bar with the width of the window.

**Acceptance Scenarios**:

1. **Given** a window 320, 390 or 600 px wide, **When** any page is open, **Then** nothing in the bar reaches past the window, in light and dark.
2. **Given** the longest status ("Charter unavailable", "Charter 0.2.0-rc.10"), **When** the bar is shown at these widths, **Then** the status is on screen and can be read in full.
3. **Given** text at 200%, **When** the window is 320 to 1280 px wide, **Then** the same holds.

---

### User Story 2 - The bar does not cover the page (Priority: P1)

A person scrolls or moves through a page with the keyboard. On a narrow window the bar moves away with the page, so that it does not fill a low window. Where it stays, the page keeps room for it. What has the focus is never under it.

**Why this priority**: A bar that becomes taller and stays fixed would trade one barrier for another (WCAG 2.2, 2.4.11).

**Independent Test**: At 390 x 500 px, scroll down and see the bar leave. In low windows, narrow and wide, walk through the pages with Tab and Shift+Tab and compare each focused element with the bar.

**Acceptance Scenarios**:

1. **Given** a window 320 or 390 px wide and a page higher than it, **When** the person scrolls down, **Then** the bar leaves the window with the page.
2. **Given** Connection or an activation at 390 x 500 px, or an activation or Register at 320 x 256 px, **When** the person walks through it with Tab and Shift+Tab, **Then** no focused element is under the bar.
3. **Given** an activation, a pack or Register at 768 x 300 or 1280 x 300 px, or at 1600 x 600 px with text at 200%, **When** the person does the same, **Then** no focused element is under the bar, which stays.
4. **Given** the same windows, **When** the page jumps to an element, **Then** that element is below the bar.

---

### User Story 3 - Reach every tab on a phone (Priority: P1)

A person opens an activation on a phone. All six tabs are on screen, on two rows where one is too short.

**Why this priority**: With the bar repaired, this row (397 px) is what still makes the page scroll sideways.

**Independent Test**: Open an activation at 320, 360 and 390 px and compare every tab with the window.

**Acceptance Scenarios**:

1. **Given** a window from 320 px, **When** an activation, a pack or Register is open, **Then** every tab is inside the window, also with text at 200%, and at the normal text size the page does not scroll sideways.
2. **Given** tabs that fit one row, **When** the page is open, **Then** the row looks as before.

---

### User Story 4 - Nothing changes on a wide screen (Priority: P2)

A person on a wide screen, with text at the normal size, sees the bar and the tabs as before: one row, the same height, the bar fixed to the top.

**Independent Test**: Compare pictures at 768 and 1280 px before and after.

**Acceptance Scenarios**:

1. **Given** a window from 768 px and text at the normal size, **When** a page is open, **Then** the bar is one row, 57 px high with its line, stays at the top while scrolling, and looks as before.
2. **Given** any width, **When** the person uses Tab or a screen reader, **Then** the order is: name, Connection, Offering, Activations, Register, status, theme choice; and the current page is marked as before.

### Edge Cases

- A status longer than any known one goes onto another row on a narrow window. Where the bar stays, such a status breaks inside instead, as before, and the bar keeps its height. A status of 40 characters or more without a place to break still does not fit, as before; Charter gives no such version.
- From about 615 to 735 px the bar fitted before, with the name broken into two lines, and stayed. Now it moves away with the page there, and has two rows up to about 675 px.
- With text at 200% in a window of 1280 px the bar fitted before and stayed. Now it has two rows and moves away. Any one point of change costs something here; a bar of two rows that stays would cover a fifth of a low window.
- A scrollbar that takes room makes the page narrower than the window. At 768 px the bar stays all the same.
- A menu that is open while the page scrolls moves away with the bar on a narrow window.
- No page on `main` jumps to a heading by itself. Open work does, and has a margin of its own for it. That margin adds to the room of the page: a little more space above, nothing hidden. It can go once both are in.
- At 200% text, below about 560 px, lists of facts on the connection, pack and effective artefact pages and the list of packs for a new activation are still too wide. Not repaired here.

## Requirements *(mandatory)*

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | The bar fits | As a person on a phone, I want everything in the bar inside the window from 320 px up, with every connection status, so that no page scrolls sideways because of it. | High | Done | [build] | no |
| FR-002 | Enlarged text fits | As a person who enlarges text to 200%, I want FR-001 to hold as well, so that I can read and use the bar. | High | Done | [build] | no |
| FR-003 | A tall bar moves away | As a person with a small window, I want a bar that may have more than one row to scroll with the page, so that it covers nothing. | High | Done | [build] | no |
| FR-004 | Same order and mark | As a keyboard or screen reader user, I want the order, the names and the mark of the current page unchanged, and the order on screen to be the same, so that I find my way as before. | High | Done | [ratchet] | yes; paired with FR-001 on the same page and width |
| FR-005 | Same on a wide screen | As a person on a wide screen, I want one row, the same height and a fixed bar from 768 px at the normal text size, and tabs that look the same, so that nothing changes for me. | High | Done | [ratchet] | yes; paired with FR-003 and FR-007 on the same fixture |
| FR-006 | Focus is not covered | As a keyboard user, I want what has the focus, or is jumped to, below the bar where the bar stays, so that I see where I am. | High | Done | [build] | no |
| FR-007 | Tabs fit | As a person on a phone, I want every tab inside the window from 320 px up, also with text at 200%, so that I reach each part of a page. | High | Done | [build] | no |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Accessible | 0 new axe violations on the pages, at 320 and 1280 px, in light and dark. | Accessibility | High | Done |
| NFR-002 | No regressions | 100% of the existing web UI and host tests pass, none skipped, weakened or edited; no budget warning. | Quality | High | Done |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | Wrapping, no menu | The bar wraps. The tabs wrap in their shared component; `activation.page.ts` is not touched, because open work changes it. No menu that opens, no new component, no new dependency. | Scope | High | Done |
| C-002 | Merges with open work | No conflict with any open pull request. 22 and 39 change the line of the status link and the line of the tab itself. | Technical | High | Done |
| C-003 | Browser check waits for 22 | The unit runner cannot measure a layout. The browser check is kept as a patch in this folder and is added once the browser checks of pull request 22 are in. Red and green are proven in a trial merge. | Quality | High | Done |

## Success Criteria *(mandatory)*

- **SC-001**: At 320, 390 and 600 px, 0 px of the bar are outside the window (today 295, 225 and 15 px). - [build] · no-op passable: no
- **SC-002**: In the windows named in User Story 2, 0 focused elements are under the bar when the page is walked with Tab and Shift+Tab. Each of these cases has at least one today, except Register at 320 x 256 px, where only a table higher than the window is partly covered; that case is red today because the bar does not leave. - [build] · no-op passable: no
- **SC-003**: Pictures at 768 and 1280 px are the same, pixel for pixel, before and after, on an activation, a pack and Register, in light and dark. - [ratchet] · no-op passable: yes; paired with SC-001
- **SC-004**: At 320, 360 and 390 px an activation is as wide as the window (today 397 px once the bar fits). - [build] · no-op passable: no

## Assumptions

- "Can be reached" means: on screen without scrolling sideways, and usable by touch and keyboard.
- The bar may have three rows on a phone and four at 320 px. Fewer rows would need a menu, smaller targets or an order on screen that differs from the keyboard's.
