# Mission Specification: The review of the ten open changes

**Mission Branch**: `claude/mission-round-2`
**Created**: 2026-12-31
**Status**: Draft
**Input**: The maintainer's review of the open pull requests 71, 77, 86, 88 to 94 (comment on open-kitty/pack-composer#71). The orchestrator's brief and its answers to the plan replace the discovery interview.

## Intent Summary

- **Actor**: a person who reads and changes an activation or a pack while others change it too, some of them with the keyboard, a screen reader or a narrow page; and the maintainer, who has to keep ten changes that touch the same parts in mind.
- **Trigger**: the ten changes were made side by side. Together, two of them follow different rules, some code is there more than once, and tests repeat each other.
- **Outcome**: one rule for each thing, in the change it belongs to, and no guarantee of the ten lost.
- **Rule that always holds**: what a person did not ask for is not read, and what they have not saved is not dropped.

## Terms

- **Link**: one of the ten changes, as the branch `claude/round-2-<number>`. Each contains the ones before it: 71, 86, 88, 89, 93, 90, 91, 92, 94, 77.
- **The note**: "… may have changed while the page was open. The list of artefacts and the rest of the page may not match. Read again to bring them together." It came with 93.
- **Starting over**: Charter does not continue a list from where it stopped, so "Read the list again" reads it from its first page.

## User Scenarios & Testing

### User Story 1 - A choice is not dropped by reading a list (Priority: P1)

A person ticks another pack for an activation and does not save yet. They look at the list of what is in force and press "Load more". The activation changed meanwhile, so Charter refuses. They press "Read the list again". The list is new, and a note says that the rest of the page may be older. Their choice is still there. "Read again" in the note brings the rest up to date, and that is the moment at which the choice starts again.

**Why this priority**: today the choice is gone after "Read the list again", and what says so stands in a tab the person is not looking at.

**Independent Test**: tick a pack, change the activation elsewhere, start the list over, look at the choice and for the note.

**Acceptance Scenarios**:

1. **Given** an unsaved choice of packs and a list that has to start over, **When** "Read the list again" is pressed, **Then** only the list is asked for, the choice is kept, and the note is there.
2. **Given** the same after the stored activation changed, **When** the person saves the choice, **Then** the change names the revision they were shown, so that Charter refuses it and the page says so.
3. **Given** the note, **When** its "Read again" is pressed, **Then** everything is of one revision, the note is gone and the focus is on the list.
4. **Given** a pack that was replaced, **When** its list starts over, **Then** the same: only the list is asked for, and the note is there.
5. **Given** a list that started over, **When** the rest of the page has been read again, **Then** no note is there. Until then it stays, also when the list and the facts agree: other parts, such as the presets, can still be older.

### User Story 2 - A table stays a table (Priority: P1)

A person with a screen reader reads why Charter refused a change, on a narrow page or with enlarged text. The violations are announced as a table with its columns.

**Why this priority**: shown as blocks, the table is none any more for assistive technology.

**Independent Test**: read the accessibility tree of a refusal with violations at a narrow width.

**Acceptance Scenarios**:

1. **Given** a refusal with violations on a narrow page, **When** the browser is asked for its accessibility tree, **Then** it holds a table with a row of three column headers and a row of three cells for each violation.

### User Story 3 - The focus and what is said of it (Priority: P2)

A person with the keyboard or a screen reader asks for more rows, or for a part of the page again.

**Independent Test**: press, look at the button and at what the focus is on, then move on.

**Acceptance Scenarios**:

1. **Given** the focus on "Load more", **When** it is pressed, **Then** the button keeps the focus and says that it is not available until the answer is in.
2. **Given** a section that took the focus because its button went, **When** the focus leaves it, **Then** it is no group with a name any more and cannot be focused by a click.
3. **Given** a row that moves while its button is unavailable, **When** the new order is drawn, **Then** the button has the focus again, and is disabled again if it could not take it.

### User Story 4 - A list of a pack that is read again (Priority: P3)

A person has loaded several pages of a pack's list. When it is read again, as many rows come as were shown, in as few requests as for an activation.

**Independent Test**: load two pages, read again, count the requests.

**Acceptance Scenarios**:

1. **Given** 100 rows of a pack, **When** the list is read again, **Then** Charter is asked once, for 100 rows.

### Edge Cases

- The change comes between the refusal and the press, or between the new list and the reading of the rest: the note says so in each case.
- A part of the page that the list is compared with could not be read, or was read again by itself: after a list started over the note is there all the same.
- Charter did not continue the list for another reason than a change: the note is there too. It says "may", and the page cannot tell.
- The list starts over and cannot be read: the page says why, and nothing around it is read.
- Charter gives smaller pages than it was asked for, which its contract allows: rows of two revisions are still never mixed.
- No fingerprint comes with the answers and it is not known which was read first: nothing is asked and nothing is said, as before.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | A list that starts over reads itself only | As a person with an unsaved choice, I want "Read the list again" to read the list and nothing else. | High | Open | [fix] | no |
| FR-002 | The note says the rest | As a person, I want to be told, with a button that reads everything again, whenever the rest of the page may be older than the list that started over. | High | Open | [fix] | no |
| FR-003 | One place that asks which revision a list is of | As the maintainer, I want the check of later pages and the note to ask Charter about a pack in one place, and where their rules differ, to read why. (Changed after the first review: one rule for both let a list mix revisions, see the plan.) | Medium | Open | [refactor] | yes, paired with NFR-002 |
| FR-004 | A pack's list is read again in one request | As a person, I want the list of a pack to ask for as many rows as it shows. | Medium | Open | [fix] | no |
| FR-005 | The part below a list knows no pack | As the maintainer, I want the sentence about a pack where the pack is. | Low | Open | [refactor] | no |
| FR-006 | One way to keep the focus | As the maintainer, I want one helper for "had the focus, and nobody chose another place since". | Medium | Open | [refactor] | yes, paired with NFR-002 |
| FR-007 | A held button takes the focus back itself | As a person with the keyboard, I want a button whose row moved to keep the focus, without anything reaching past Angular. | Medium | Open | [refactor] | no |
| FR-008 | A name only while it has the focus | As a person with a screen reader, I want a part to be a named group only while the focus is on it. | Medium | Open | [fix] | no |
| FR-009 | "Load more" says that it is not available | As a person with a screen reader, I want to hear that a press does nothing while the page is read. | Medium | Open | [fix] | no |
| FR-010 | The violations are a table at every width | As a person with a screen reader, I want the violations as a table on narrow pages too. | High | Open | [fix] | no |
| FR-011 | Tests once for each guarantee | As the maintainer, I want tests that hold the same guarantee twice joined. | Medium | Open | [refactor] | no |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Red first | Every test for a [fix] fails before the change, on the assertion it is about. | Quality | High | Open |
| NFR-002 | No guarantee lost | For every join of tests there is a list of breaks; the joined tests fail on 100% of the breaks on which the old tests failed. At most 75 tests go. | Quality | High | Open |
| NFR-003 | Every link stands alone | On each of the ten links the build, all web UI and host tests and all browser and axe checks pass, 0 skipped. | Reliability | High | Open |
| NFR-004 | No more requests | Nothing asks Charter more often than before, except the "Read again" the person presses. | Performance | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | Only merges and commits on top | No link is rebased, squashed or amended once pushed, so that each pull request can be moved forward to it. | Process | High | Open |
| C-002 | Each change in its own link | A change is a commit on the link it belongs to; the later links merge it. | Process | High | Open |
| C-003 | Documentation follows | `docs/architecture.md` changes in the same commit as the behaviour. | Documentation | High | Open |
| C-004 | The two gaps of #98 stay | They belong to changes that are merged already. | Scope | Medium | Open |

## Success Criteria

### Measurable Outcomes

- **SC-001**: After "Read the list again", 0 unsaved choices are dropped and 0 pages hold parts that may differ without the note. — [fix] · no-op passable: no
- **SC-002**: In 0 orders of answers does a list mix two revisions, except when a pack is replaced before a later page is read and put back before the question that follows, as before. — [ratchet] · no-op passable: yes, paired with NFR-002
- **SC-003**: At every width the browser reports the violations as a table. — [fix] · no-op passable: no

## Assumptions

- The words of the note and of the buttons do not change.
- 88 keeps reading what stands around a list again until 93 is merged, because the note comes with 93.
