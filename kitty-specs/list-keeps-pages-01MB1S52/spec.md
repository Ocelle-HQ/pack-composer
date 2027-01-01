# Mission Specification: A long list keeps its rows

**Mission Branch**: `claude/mission-list-keeps-pages`
**Created**: 2026-12-29
**Status**: Draft
**Input**: "A change takes a long list back to its first page", open-kitty/pack-composer#72. The orchestrator's brief replaces the discovery interview: it states the bug, its cause, the expected behaviour, the choices left to the plan, and the proof wanted.

## Intent Summary

- **Actor**: a person who works in the list of artefacts of an activation or of a pack.
- **Trigger**: they have loaded more than one page, and change an artefact or press "Read again".
- **Outcome**: the list shows as many rows as before, read anew, with the changed row among them.
- **Rule that always holds**: rows from before and after a change are never on the screen together.

## Terms

- **Page**: what Charter answers to one request for a list.
- **Later page**: what "Load more" adds to a list.
- **Choice**: the pack or activation, with the kind and state chosen in the filters.

## User Scenarios & Testing

### User Story 1 - Change an artefact far down the list (Priority: P1)

A person opens an activation with 120 artefacts, presses "Load more", and excludes the artefact in row 80. The rows stay, marked as being read again. Then all 100 rows are there anew, and row 80 says that it is excluded.

**Why this priority**: today the list falls back to 50 rows and the changed row is off the screen. After every change the person has to load and search again.

**Independent Test**: load two pages, exclude an artefact of the second one, and look at the rows before, during and after the answer.

**Acceptance Scenarios**:

1. **Given** a list with a later page on screen, **When** an artefact of that page is changed, **Then** the list shows as many rows as before, and the changed row with its new state.
2. **Given** the same, **When** "Read again" is pressed, **Then** the same holds.
3. **Given** the list is being read again, **When** only a part of the new rows is in, **Then** the screen still shows the old rows only, marked as being read again.
4. **Given** a filter that no longer lets the changed row in, **When** the list is read again, **Then** that row is gone, and the others are there.

### User Story 2 - A part cannot be read again (Priority: P2)

A person has several hundred rows on screen and presses "Read again". Charter answers the first part and then fails. What could be read stays, with the reason below it and a button that asks for the rest.

**Why this priority**: it is rare, but without a rule the list would vanish or look complete.

**Independent Test**: let the second request of a re-read fail, and look at the rows, the reason and the button.

**Acceptance Scenarios**:

1. **Given** the second part is refused or unavailable, **When** that is known, **Then** the rows of the first part are shown, with the reason and one button below them.
2. **Given** that part was unavailable or refused, **When** the button is pressed, **Then** the next rows follow those that are there; and when it fails again, those that are there stay.
3. **Given** Charter no longer takes the cursor of that part, which it says with a `400` without a code, **When** the button is pressed, **Then** the whole list is read again, the reason and the button stay until it is in, and the focus goes to the first new row: Charter does not go on in a list that somebody else changed meanwhile.
4. **Given** the first part fails already, **When** that is known, **Then** the section says why, as before; and once it can be read again, as many rows as before come back.

### User Story 3 - Choose something else (Priority: P2)

A person has loaded several pages and chooses another kind, state, pack or activation. The new list starts with its first page.

**Why this priority**: it works today and must not get lost.

**Independent Test**: load two pages, choose another filter, and look at what is asked.

**Acceptance Scenarios**:

1. **Given** several pages on screen, **When** another choice is made, **Then** one page is asked for, and nothing of the old list is shown.
2. **Given** the same, **When** the person goes back to the first choice, **Then** that starts with its first page too.

### Edge Cases

- The list has become shorter: all of it is shown, without "Load more". When nothing is left, the section says so.
- Only the first page was shown: the re-read asks for what it asked for before, in the same way.
- A second change after the first: the list is as long as before both.
- Another change, or "Read again", while the list is being read again: the re-read starts anew and still brings as many rows. The one overtaken asks for nothing more.
- "Load more" was pressed and the re-read comes before the answer: that answer belongs to the old list and is dropped, as today. "Load more" is back, with the focus if it had it, once the re-read is in.
- While the list is being read again there is no "Load more", as today.
- Charter answers fewer rows in one page than were asked for: the rest is asked for after it.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | As many rows as before | As a person, I want the list to show as many rows after a change or "Read again" as before, if there still are as many, with the changed one among them (see Assumptions). | High | Open | [fix] | no |
| FR-002 | Never mixed | As a person, I want the old rows to stay, marked as being read again, until all new ones are in. | High | Open | [fix] | no |
| FR-003 | A part that fails | As a person, I want what could be read to stay, with the reason below it and a way to ask for the rest. | High | Open | [fix] | no |
| FR-004 | Another choice starts anew | As a person, I want another filter, pack or activation to start with its first page. | High | Open | [ratchet] | yes, paired with FR-001 |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Red first | 100% of the tests for FR-001 to FR-003 fail on the unfixed code on the assertion they are about. Tests that pass there are guards, each proved by a break. | Quality | High | Open |
| NFR-002 | Existing suites pass | All 20 host tests and all 170 web UI tests of the base pass, unedited but for the one that requires the later pages to be gone after a re-read. | Reliability | High | Open |
| NFR-003 | Few requests | A re-read of n rows of an activation takes 1 request for each 200 rows or part of them, and never more requests than the person needed to load them. A list of one page takes the same 1 request as before. | Performance | High | Open |
| NFR-004 | Works with the open changes | Merged with the open branches, no test fails that does not fail without this branch, and the focus after a change is on the changed row. | Compatibility | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | One repair | The shared list is repaired, not a page. | Technical | High | Open |
| C-002 | Documentation follows | `docs/architecture.md` changes in the same commit. | Documentation | High | Open |
| C-003 | No new dependency | None is added. | Technical | High | Open |
| C-004 | The focus rules hold | What `focus-after-retry-01MB1MMP` says of the focus stays true. | Accessibility | High | Open |

## Success Criteria

### Measurable Outcomes

- **SC-001**: In 100% of the changes of an artefact on a later page that the filter still lets in, and that bring no new artefact before it, the changed row is on the page afterwards. — [fix] · no-op passable: no
- **SC-002**: At 0 moments of a re-read are rows from before and after the re-read on the screen together. — [ratchet] · no-op passable: yes, paired with SC-001

## Assumptions

- "As many rows as before" counts rows, not artefacts. When a change brings new artefacts into the filter that stand before the changed one, the last rows move below "Load more".
- The list of a pack has no "Read again" of its own while it shows rows. The rule holds for it in the shared list, should it get one.
