# Mission Specification: Enlarged text fits a narrow screen

**Mission Branch**: `claude/mission-enlarged-text`
**Created**: 2026-12-29
**Status**: Draft
**Input**: Found while the top bar was repaired (mission narrow-top-bar): with text at 200% on a narrow window some pages are still wider than the window. This mission builds on that one, because without its bar and tabs every page stays too wide.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read a page with text at 200% (Priority: P1)

A person who needs large text sets it to 200% and uses a phone or a narrow window. Every page stays still sideways. What does not fit side by side stands below each other.

**Why this priority**: Today the values on Connection, a pack and an effective artefact start or end off screen. To read one line the person has to scroll sideways and back (WCAG 2.2, 1.4.10 and 1.4.4).

**Independent Test**: Set the text to 200%, open every page and every tab at 320 to 1280 px, and compare the width of the page with the window.

**Acceptance Scenarios**:

1. **Given** text at 200% and a window from 320 to 1280 px, **When** any page or tab is open, **Then** the page is not wider than the window, in light and dark.
2. **Given** a list of facts that does not fit in two columns, **When** it is shown, **Then** each value stands below its name and can be read in full.
3. **Given** the list of packs of a new or stored activation, **When** a pack's version or level does not fit beside its name, **Then** it goes onto the next row of the same pack.
4. **Given** the two buttons that register a pack, or the heading of a skipped group and its count, **When** they do not fit one row, **Then** the second goes onto the next row.

---

### User Story 2 - Long names stay inside (Priority: P2)

A pack, an activation or a path has a long name without a space. It breaks onto another line where it must.

**Independent Test**: Put a long name without spaces in the places of User Story 1 at 320 px, at 100% and 200%.

**Acceptance Scenarios**:

1. **Given** a name of 40 characters, **When** it is the heading of a pack or an activation, or a value in a list of facts, **Then** the page is not wider than the window from 320 px, at 100% and 200%.

---

### User Story 3 - Nothing changes at the normal text size (Priority: P1)

A person with text at the normal size sees every page as before, on a phone and on a wide screen.

**Independent Test**: Compare pictures of every page and tab at 320, 390, 768 and 1280 px before and after.

**Acceptance Scenarios**:

1. **Given** text at 100%, **When** any page or tab is open at 320, 390, 768 or 1280 px, **Then** it looks as before, pixel for pixel.

### Edge Cases

- With text at 200% a list of facts is one column below 640 px of width, also where two columns would just have fitted. One rule for all lists is easier to know than one for each.
- The document view has two columns from 640 px at the normal text size. At 200% it now has them from 1280 px.
- A window of exactly 320 px beside a scrollbar that takes room leaves less than 320 px: the lists are then one column at the normal text size too.
- Tables, code and pictures scroll inside their own frame, as before.
- Open work brings more lists of the same kind (the relations page and its card). They are measured in the trial merge and, if too wide, get a patch in this folder.

## Requirements *(mandatory)*

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | Pages fit | As a person with text at 200%, I want every page and tab no wider than the window from 320 to 1280 px, so that I read without scrolling sideways. | High | Open | [build] | no |
| FR-002 | Facts below each other | As the same person, I want each value below its name where two columns do not fit, so that I can read both. | High | Open | [build] | no |
| FR-003 | Long names break | As a person with long names, I want them to break inside the window, so that they widen no page. | Medium | Open | [build] | no |
| FR-004 | Same at the normal size | As a person with text at the normal size, I want every page as before from 320 px, so that nothing changes for me. | High | Open | [ratchet] | yes; paired with FR-001 on the same pages |
| FR-005 | Same order and meaning | As a screen reader user, I want names and values in the same order and the same lists, so that I hear what I heard before. | High | Open | [ratchet] | yes; paired with FR-002 on the same lists |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Accessible | 0 new axe violations at 320 px with text at 200% and at 1280 px at 100%, in light and dark. | Accessibility | High | Open |
| NFR-002 | No regressions | 100% of the existing web UI and host tests pass, none skipped, weakened or edited; no budget warning. | Quality | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | Styles only | Only classes change. No new component, script or dependency. | Scope | High | Open |
| C-002 | Merges with open work | No conflict with an open pull request, except on the effective artefact page, where two open branches change the line above the list and conflict with each other already. The resolution is written down. | Technical | High | Open |
| C-003 | Browser check waits for 22 | As in the mission before: kept as a patch in this folder, proven red and green in a trial merge. | Quality | High | Open |

## Success Criteria *(mandatory)*

- **SC-001**: With text at 200%, 0 pages and tabs are wider than the window at 320, 360, 390, 480, 560, 640, 768, 1024 and 1280 px (today up to 555 px at 320, and 790 at 640). - [build] · no-op passable: no
- **SC-002**: At 100%, pictures of all pages and tabs at 320, 390, 768 and 1280 px are the same before and after, in light and dark. - [ratchet] · no-op passable: yes; paired with SC-001
- **SC-003**: A name of 40 characters without a space widens no page of User Story 2 at 320 px. - [build] · no-op passable: no

## Assumptions

- "Text at 200%" is measured by the size of the page's root text, as in the mission before. A browser's own text setting acts the same way on `rem`.
- A name may break at any character where it has no better place. Charter's ids have no hyphenation of their own.
