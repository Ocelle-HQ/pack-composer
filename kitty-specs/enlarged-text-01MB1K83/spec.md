# Mission Specification: Enlarged text fits a narrow screen

**Mission Branch**: `claude/mission-enlarged-text`
**Created**: 2026-12-29
**Status**: Draft
**Input**: Upstream issue #57 (enlarged text makes pages wider than a narrow window). Found while the top bar was repaired (mission narrow-top-bar): with text at 200% on a narrow window some pages are still wider than the window. This mission builds on that one, because without its bar and tabs every page stays too wide.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read a page with text at 200% (Priority: P1)

A person who needs large text sets it to 200% and uses a phone or a narrow window. Every page stays still sideways. What does not fit side by side stands below each other.

**Why this priority**: Today the values on Connection, a pack and an effective artefact start or end off screen. To read one line the person has to scroll sideways and back (WCAG 2.2, 1.4.10 and 1.4.4).

**Independent Test**: Set the text to 200%, open every page and every tab at 320 to 1280 px, and compare the width of the page with the window.

**Acceptance Scenarios**:

1. **Given** text at 200% and a window from 320 to 1280 px, **When** any page or tab is open, or shows what an action brought (a chosen pack, a change that is done or refused, a registration), **Then** the page is not wider than the window, in light and dark.
2. **Given** a list of facts that does not fit in two columns, **When** it is shown, **Then** each value stands below its name and can be read in full.
3. **Given** the list of packs of a new or stored activation, **When** a pack's version or level does not fit beside its name, **Then** it goes onto the next row of the same pack.
4. **Given** the two buttons that register a pack, or the heading of a skipped group and its count, **When** they do not fit one row, **Then** the second goes onto the next row, and no label of a button is broken inside a word.

---

### User Story 2 - Long names stay inside (Priority: P2)

A pack, an activation or a path has a long name without a space. It breaks onto another line where it must.

**Independent Test**: Put a long name without spaces in the places of User Story 1 at 320 px, at 100% and 200%.

**Acceptance Scenarios**:

1. **Given** a name of 40 characters, **When** it is in the path at the top, the heading of a pack, an activation or an artefact, a list of facts, the list of packs, the presets, the references, a refusal or the document view, **Then** the page is not wider than the window from 320 px, at 100% and 200%.

---

### User Story 3 - Nothing changes at the normal text size (Priority: P1)

A person with text at the normal size sees every page as before, on a phone and on a wide screen.

**Independent Test**: Compare pictures of every page and tab at 320, 390, 768 and 1280 px before and after.

**Acceptance Scenarios**:

1. **Given** text at 100% and values that fitted before, **When** any page or tab is open at 320, 390, 768 or 1280 px, **Then** it looks as before, pixel for pixel.
2. **Given** text at 100% and a change that is done, **When** its message is on screen at 320 px, **Then** "Dismiss" stands beside its heading as before.
3. **Given** text at 100% and a refusal with violations, **When** the window is 1024 px or wider, **Then** the table looks as before.

### Edge Cases

- With enlarged text a list of facts is one column as soon as the page is narrower than 20 times the size of the text (640 px at 200%, 400 px at 125%), also where two columns would just have fitted. One rule for all lists is easier to know than one for each.
- The document view has two columns from 640 px at the normal text size. At 200% it now has them from 1280 px. Beside a scrollbar that takes room it switches some 15 px later than before.
- A window of exactly 320 px beside a scrollbar that takes room leaves less than 320 px: the lists are then one column at the normal text size too.
- The table of violations in a refusal had no frame and widened the page, at the normal text size as well. From 56 times the size of the text (896 px at 100%) it looks as before. On a narrower page pointer, code and detail of a violation stand below each other, each under its name. That is a visible change at the normal text size too, also for a short violation that fitted before: no rule of styles alone keeps those and makes room for long codes. The operator agreed to this change (PC-014, see `landing-review.md`).
- At the normal text size a name that is too long for its row in the list of packs now breaks beside its box; the version goes below.
- Not covered: the button "Apply" with a preset name of 40 characters without a break, and the filter by kind if a kind had a name of 21 characters or more (none is known). The summary above the tabs of an activation does not break a key of 40 characters: the page then needs 332 px at 100% and 662 px at 200%, as before.
- The dialog that asks before deleting is not covered: in a low window its buttons can be out of reach. It is reported on its own (#64).
- "Dismiss" beside a change that is done goes below the heading where the page is narrower than 20 times the size of the text, also where both would just have fitted (390 px at 150%).
- In a window of 320 px with a scrollbar that takes 15 px and text at 200%, Connection needs 318 px and a pack 309 px. That is below the range promised here; before, they needed 555 and 388 px.
- Open work brings three more lists of the same kind. `research/open-work.patch` has the three lines; it applies once that work is in.

## Requirements *(mandatory)*

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | Pages fit | As a person with text at 200%, I want every page and tab, and what an action brings, no wider than the window from 320 to 1280 px, so that I read without scrolling sideways. | High | Done | [build] | no |
| FR-002 | Facts below each other | As the same person, I want each value below its name where two columns do not fit, so that I can read both. | High | Done | [build] | no |
| FR-003 | Long names break | As a person with long names, I want them to break inside the window, so that they widen no page. Labels of buttons do not break. | Medium | Done | [build] | no |
| FR-004 | Same at the normal size | As a person with text at the normal size, I want every page whose values fitted before unchanged from 320 px, but for the table of violations below 896 px, so that nothing changes for me. | High | Done | [ratchet] | yes; paired with FR-001 on the same pages |
| FR-005 | Same order and meaning | As a screen reader user, I want names and values in the same order and the same lists, so that I hear what I heard before. | High | Done | [ratchet] | yes; paired with FR-002 on the same lists |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Accessible | 0 new axe violations at 320 px with text at 200% and at 1280 px at 100%, in light and dark. | Accessibility | High | Done |
| NFR-002 | No regressions | 100% of the existing web UI and host tests pass, none skipped, weakened or edited; no budget warning. | Quality | High | Done |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | Styles only | Only classes, one style rule (`fact-list`) and the styles of the table of violations change. No new component, script or dependency. | Scope | High | Done |
| C-002 | Merges with open work | No conflict with pull request 22. Where another open branch rewrites the same lines, the resolution is written down (`research.md`). | Technical | High | Done |
| C-003 | Browser check waits for 22 | As in the mission before: kept as a patch in this folder, proven red and green in a trial merge. The operator granted the exception to PC-009; see `landing-review.md`. | Quality | High | Done |

## Success Criteria *(mandatory)*

- **SC-001**: With text at 200%, 0 pages, tabs and states after an action are wider than the window at 320, 360, 390, 480, 560, 640, 768, 1024 and 1280 px (today up to 555 px at 320, and some 800 at 640). - [build] · no-op passable: no
- **SC-002**: At 100%, pictures of all pages and tabs at 320, 390, 768 and 1280 px are the same before and after, in light and dark. - [ratchet] · no-op passable: yes; paired with SC-001
- **SC-003**: A name of 40 characters without a space widens no page of User Story 2 at 320 px, at 100% and 200%, with the exceptions named above. - [build] · no-op passable: no

## Assumptions

- "Text at 200%" is measured by the size of the page's root text, as in the mission before. A browser's own text setting acts the same way on `rem`.
- A name may break at any character where it has no better place. Charter's ids have no hyphenation of their own.
