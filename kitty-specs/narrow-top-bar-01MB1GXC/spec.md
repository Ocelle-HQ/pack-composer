# Mission Specification: The top bar fits a narrow screen

**Mission Branch**: `claude/mission-narrow-top-bar`
**Created**: 2026-12-29
**Status**: Draft
**Input**: Upstream issue "On a phone every page scrolls sideways because the top bar is too wide" (its number is recorded in the issue matrix once it is filed).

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

A person scrolls or moves through a page with the keyboard. A bar of several rows moves away with the page, so that it neither fills a low window nor covers what has the focus.

**Why this priority**: A bar that becomes taller and stays fixed would trade one barrier for another (WCAG 2.2, 2.4.11).

**Independent Test**: At 390 px, scroll down and see the bar leave; walk through the page with Tab and Shift+Tab and compare each focused element with the bar.

**Acceptance Scenarios**:

1. **Given** a bar of more than one row, **When** the person scrolls down, **Then** it leaves the window with the page.
2. **Given** a window 320 or 390 px wide, **When** the person walks through a page with Tab and Shift+Tab, **Then** no focused element is under the bar.

---

### User Story 3 - Nothing changes on a wide screen (Priority: P2)

A person on a wide screen sees the bar as before: one row, the same height, fixed to the top.

**Independent Test**: Compare pictures of the bar at 768 and 1280 px before and after.

**Acceptance Scenarios**:

1. **Given** a window from 768 px, **When** a page is open, **Then** the bar is one row, 57 px high with its line, stays at the top while scrolling, and looks as before.
2. **Given** any width, **When** the person uses Tab or a screen reader, **Then** the order is: name, Connection, Offering, Activations, Register, status, theme choice; and the current page is marked as before.

### Edge Cases

- A status longer than any known one, or text enlarged further, goes onto another row, and a word pair such as "Charter unavailable" may break between its words.
- Text enlarged by the browser's text setting, without a zoom of the page, wraps the bar at a wider window; the bar is then not fixed either.
- A page that is too wide for a reason of its own is not repaired here. The activation page is one (its row of tabs); it is reported.
- From 768 px a low window can still hide a focused element under the one-row bar, as before. It is reported, not repaired here.

## Requirements *(mandatory)*

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | The bar fits | As a person on a phone, I want everything in the bar inside the window from 320 px up, with every connection status, so that no page scrolls sideways because of it. | High | Open | [build] | no |
| FR-002 | Enlarged text fits | As a person who enlarges text to 200%, I want FR-001 to hold as well, so that I can read and use the bar. | High | Open | [build] | no |
| FR-003 | A tall bar moves away | As a person with a small window, I want a bar that may have more than one row to scroll with the page, so that it covers nothing. | High | Open | [build] | no |
| FR-004 | Same order and mark | As a keyboard or screen reader user, I want the order, the names and the mark of the current page unchanged, and the order on screen to be the same, so that I find my way as before. | High | Open | [ratchet] | yes; paired with FR-001 on the same page and width |
| FR-005 | Same on a wide screen | As a person on a wide screen, I want one row, the same height and a fixed bar from 768 px, so that nothing changes for me. | High | Open | [ratchet] | yes; paired with FR-003 on the same fixture |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Accessible | 0 new axe violations on the pages, at 320 and 1280 px, in light and dark. | Accessibility | High | Open |
| NFR-002 | No regressions | 100% of the existing web UI and host tests pass, none skipped, weakened or edited; no budget warning. | Quality | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | Wrapping, no menu | The bar wraps. No menu that opens, no new component, no new dependency. | Scope | High | Open |
| C-002 | Merges with open work | No conflict with pull requests 22 and 39, which change the line of the status link. | Technical | High | Open |
| C-003 | Browser check waits for 22 | The unit runner cannot measure a layout. The browser check is kept as a patch in this folder and is added once the browser checks of pull request 22 are in. Red and green are proven in a trial merge. | Quality | High | Open |

## Success Criteria *(mandatory)*

- **SC-001**: At 320, 390 and 600 px, 0 px of the bar are outside the window (today 295, 225 and 15 px). - [build] · no-op passable: no
- **SC-002**: At 320 and 390 px, 0 focused elements are under the bar when a page is walked with Tab and Shift+Tab. - [build] · no-op passable: no
- **SC-003**: Pictures of the bar at 768 and 1280 px are the same, pixel for pixel, before and after. - [ratchet] · no-op passable: yes; paired with SC-001

## Assumptions

- "Can be reached" means: on screen without scrolling sideways, and usable by touch and keyboard.
- The bar may have three rows on a phone and four at 320 px. Fewer rows would need a menu, smaller targets or an order on screen that differs from the keyboard's.
