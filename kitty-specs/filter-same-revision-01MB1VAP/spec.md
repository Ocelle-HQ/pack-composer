# Mission Specification: One revision after a filter

**Mission Branch**: `claude/mission-filter-same-revision`
**Created**: 2026-12-29
**Status**: Draft
**Input**: After a filter, a list can be newer than the page around it. The orchestrator's brief replaces the discovery interview: it states the bug, its cause, the expected behaviour, the limits and the proof wanted. Issue: #82.

## Intent Summary

- **Actor**: a person who looks at a pack or an activation and narrows its list with a filter.
- **Trigger**: they choose another kind (on an activation also another state) after somebody changed what the page shows.
- **Outcome**: the new list is shown, the page says that it and the rest of the page may not match, and one button reads everything again.
- **Rule that always holds**: once the page has compared them, it never shows a list beside facts of another revision without saying so, and, while Charter answers, never says so because something else changed.

## Terms

- **Facts**: what the list is compared with. For a pack: what stands above it, with version and revision. For an activation: the revision, governance fingerprint and summary above it, and the stored document, whose revision a write names.
- **Rest of the page**: the facts and everything read together with them: presets, the document of a pack, packs, tensions, skipped.
- **Revision**: Charter's mark of the content of one pack, or of the stored document of one activation.
- **Governance fingerprint**: Charter's mark of the packs that one activation builds on, with what they depend on.
- **Source fingerprint**: Charter's mark of all packs that it holds. It also changes when a pack changes that the page does not show.

## User Scenarios & Testing

### User Story 1 - The pack was replaced before I filtered (Priority: P1)

A person has the page of a pack open. A colleague replaces the pack. The person chooses a kind in the filter. The list shows the artefacts of that kind in the new revision. Above the filter still stand the version and revision of the old one. Between the filter and the list there is now a note: the pack may have changed, and the list and the rest of the page may not match. They press "Read again" beside it. Facts and list are read again, both show the new revision, and the note is gone.

**Why this priority**: today the page shows new rows below an old revision without a word. The person takes the rows for those of the revision above them.

**Independent Test**: open a pack, replace it in Charter, choose a kind, read the note, press the button.

**Acceptance Scenarios**:

1. **Given** the pack was replaced, **When** a kind is chosen, **Then** the rows of the new revision are shown, the facts stay, and the note with its button stands between the filter and the list, which does not move the filter.
2. **Given** the same, **When** the new list is empty, **Then** the note stands there too.
3. **Given** the note, **When** its button is pressed, **Then** facts, presets, document and list are read again, all show one revision, and the note goes.
4. **Given** the note, **When** another kind is chosen, **Then** the note stays.
5. **Given** a list of one page and one of several, **When** the pack was replaced and a kind is chosen, **Then** the same happens for both.

### User Story 2 - The activation or its packs changed before I filtered (Priority: P1)

The same on the page of an activation, with the filters for kind and state. The person may have ticked other packs and not saved them yet. Filtering does not touch that choice.

**Why this priority**: the same false picture, on the page from which people write.

**Independent Test**: open an activation, tick another pack without saving, change the activation in Charter, choose a kind or a state.

**Acceptance Scenarios**:

1. **Given** the activation was changed, **When** a kind or a state is chosen, **Then** the new rows are shown, the facts stay, and the note with its button stands between the filters and the list.
2. **Given** a pack that the activation builds on was replaced, and the activation itself was not changed, **When** a filter is chosen, **Then** the same.
3. **Given** a choice of packs that is not saved, **When** a filter is chosen after a change, **Then** the choice is still there, nothing but the list was read, and a write still names the revision that the facts show.
4. **Given** the note, **When** its button is pressed, **Then** the whole page is read again as by "Read again" at its top, and the note goes.

### User Story 3 - It changed while the page was read (Priority: P1)

A person opens a pack, or presses "Read again" or "Read the list again". The page asks for facts and list one beside the other or one after the other. A colleague replaces the pack in between. Facts and list are then of two revisions without any filter. The same note says so.

**Why this priority**: the same false picture by another way. One rule covers every reading of a list, not only one after a filter.

**Independent Test**: replace the pack between the two answers, in both orders, when the page opens, while the button's reads are under way, and after "Read the list again" between the new rows and the facts.

**Acceptance Scenarios**:

1. **Given** a page that opens, **When** the pack or the activation is changed between the reads of facts and list, **Then** the note is there, whichever of the two is newer.
2. **Given** "Read again", or a list that starts over, **When** the change comes between facts and list, **Then** the same, and one more press ends it.

### User Story 4 - Nothing of this changed (Priority: P1)

A person filters while nothing changed, or while a colleague changes a pack that the page does not show. The page says nothing.

**Why this priority**: a note that is often wrong is soon ignored.

**Independent Test**: open a pack and an activation, change another pack in Charter, use the filters.

**Acceptance Scenarios**:

1. **Given** nothing changed, **When** a filter is chosen, **Then** Charter is asked for the list only, and nothing is said.
2. **Given** another pack changed, **When** a filter is chosen, **Then** nothing is said.

### Edge Cases

- Charter does not answer, or refuses, when the page finds out whether the pack changed: the rows are shown and the note stands there. It says "may", which is true.
- Charter is changed again while the page reads after a press: the note stays and is said again. Nothing is read again without a press.
- The note also comes when only the stored document of an activation is newer, because a write would name that revision.
- Something is changed between the reads of facts and, say, presets, or one section alone is read again by its own button: that is not compared. It has nothing to do with the list and is so today.
- The pack is replaced and put back: it is the same revision, so nothing is said. If the list was read in between, nobody can tell; that is accepted, as for a later page.
- Facts or list cannot be read: there is nothing to compare, so a note that is there stays with its button, and none comes. What the page says in their place is as today.
- A write is under way, and a filter is chosen: nothing is said of the person's own change before the page has read again after it.
- "Load more" and this note both have something to say: both may stand. Either button ends both, once all is read and matches.
- Another pack or activation is opened on the same page: nothing of the note comes along.
- After a write, "Read again", or a list that starts over, facts and list are read one after the other: nothing is said for the time in between.
- Another pack is changed just between the reads of the list and of the facts of a pack, and the facts are the newer ones: the page cannot tell this from a change of its own pack, so the note comes. It says "may". This can last as long as the facts could not be read. It does not come from a filter, where the facts are older than the list. For a change elsewhere the note comes only here and when the page asks about the pack and Charter does not answer, also after a filter: then the page cannot find out.
- The source fingerprint is missing. The contract promises it. Then the revision alone decides after a filter, with at most one request for each list begun. When facts and list are read together, nothing is said only because it is missing.
- The packs stored in the activation were changed, and the person presses "Read again" with a choice of packs that is not saved: the choice starts anew from what is stored, as by the button at the top today.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | Say it for a pack | As a person, I want to be told when a filtered list and the facts of a pack may not match. | High | Open | [fix] | no |
| FR-002 | Say it for an activation | As a person, I want to be told the same on an activation, when it or one of its packs changed. | High | Open | [fix] | no |
| FR-003 | One button | As a person, I want one button there that reads facts and list again. | High | Open | [fix] | no |
| FR-004 | No false word | As a person, I want to read nothing of this when neither what I look at nor its packs changed, but for the edge case named above, in which another pack changed, and while Charter answers. | High | Open | [ratchet] | yes, paired with FR-001 and FR-002 |
| FR-005 | Nothing by itself | As a person, I want a filter to leave the facts, my choice of packs and the revision that a write names as they are. | High | Open | [ratchet] | yes, paired with FR-002 |
| FR-006 | Filter keeps the focus | As a person with a keyboard, I want the focus to stay on the filter, and the filter to stay in its place. | High | Open | [ratchet] | yes, paired with FR-001 |
| FR-007 | Focus after the button | As a person with a keyboard, I want the focus to go to the list when the button I pressed is gone, and to stay on it otherwise. | High | Open | [fix] | no |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Red first | 100% of the tests for FR-001, FR-002, FR-003 and FR-007 fail on the unfixed code on the assertion they are about. Tests that pass there are guards, each proved by a break. | Quality | High | Open |
| NFR-002 | Few requests | 0 further requests for an activation. For a pack 0 while the facts were read and the source fingerprint is the same, otherwise (also when it is missing) at most 1 for each list begun, and 0 that repeat by themselves. | Performance | High | Open |
| NFR-003 | Existing tests | 0 tests skipped, weakened or deleted. | Reliability | High | Open |
| NFR-004 | Works with the open changes | Merged with the open branches, 0 tests fail that do not fail without this branch. | Compatibility | High | Open |
| NFR-005 | Accessible | axe finds 0 new violations with the note on screen, in light and dark; the note is said once to screen readers when it comes, and again after each press that did not end it. | Accessibility | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | One way for both | The pages of a pack and of an activation behave the same and share the note. | Technical | High | Open |
| C-002 | Marks are Charter's | Only marks that Charter gives are compared. Rows are not. | Product | High | Open |
| C-003 | Documentation follows | `docs/architecture.md` changes in the same commit. | Documentation | High | Open |
| C-004 | No new dependency | None is added. | Technical | High | Open |

## Success Criteria

### Measurable Outcomes

- **SC-001**: After a change and a filter, list and facts of different revisions stand on a page without the note only until Charter has answered what the pack's revision is. Today they always do. — [fix] · no-op passable: no
- **SC-002**: 1 press brings list and facts to one revision, unless Charter changes again meanwhile. — [fix] · no-op passable: no
- **SC-003**: After a filter, with changes elsewhere only and Charter answering, the note is shown 0 times. — [ratchet] · no-op passable: yes, paired with SC-001

## Assumptions

- Two reads with the same source fingerprint saw the same files of every pack. The contract says so.
- The governance fingerprint of a list does not depend on its filters. The contract defines it by the packs alone.
