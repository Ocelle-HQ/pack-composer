# Mission Specification: One revision in the list of a pack

**Mission Branch**: `claude/mission-one-pack-revision`
**Created**: 2026-12-29
**Status**: Draft
**Input**: "Load more" on a pack can mix rows of two revisions. The orchestrator's brief replaces the discovery interview: it states the bug, its cause, the expected behaviour, the limits and the proof wanted. Issue: #79.

## Intent Summary

- **Actor**: a person who reads the long list of a pack's artefacts.
- **Trigger**: they press "Load more" after somebody replaced or changed that pack.
- **Outcome**: nothing is added. The page says that the pack may have changed meanwhile, and one button reads the list again.
- **Rule that always holds**: the rows of one list come from one revision of the pack, and nobody is told of a change because another pack changed.

## Terms

- **Revision**: Charter's mark of the content of one pack. It changes when the content of a file of that pack does.
- **Fingerprint**: the mark that Charter sends with each page of the list. It covers the files of all packs that Charter holds, so it also changes when another pack does.
- **Later page**: what "Load more" brings, or a further part when a long list is read again.

## User Scenarios & Testing

### User Story 1 - The pack was replaced while I read (Priority: P1)

A person has the first 50 artefacts of a pack on screen, and the revision above them. A colleague replaces the pack. The person presses "Load more". The 50 rows and the revision above them stay as they are. Below the list the page says that the pack may have changed meanwhile, and offers "Read the list again". They press it. The list is read again, and once its rows are in, what stands above it is read again too. Both show the new revision. "Load more" goes on from there.

**Why this priority**: today rows of both revisions stand in one list, below the old revision, without a word. An artefact can be missing or appear twice, and nothing shows it.

**Independent Test**: open a pack with several pages, replace it in Charter, press the button below the list until the list is complete.

**Acceptance Scenarios**:

1. **Given** a list with more to come, **When** the pack was replaced and "Load more" is pressed, **Then** no row is added, the page says that the pack may have changed meanwhile, and the one button below the list is "Read the list again".
2. **Given** that button, **When** it is pressed, **Then** the list is read from its start, as often as after a refused place, and holds only rows of one revision.
3. **Given** that button, **When** it is pressed, **Then**, once the new rows are in, the pack's facts, its presets and its document are read again too, so that the revision above the list is that of the rows.
4. **Given** a long list that is read again in several parts, **When** the pack is replaced between two parts, **Then** the parts are not mixed either: what came first is shown, with the same sentence and button.

### User Story 2 - Something else changed (Priority: P1)

A colleague registers or changes another pack. The person presses "Load more", and the rows are added as if nothing had happened, because nothing had happened to this pack.

**Why this priority**: a warning that is often wrong is soon ignored, and a long list would have to be read again for nothing.

**Independent Test**: open a pack with several pages, change another pack in Charter, press "Load more".

**Acceptance Scenarios**:

1. **Given** nothing changed, **When** "Load more" is pressed, **Then** the rows are added, and Charter is asked for that page only.
2. **Given** another pack changed, **When** "Load more" is pressed, **Then** the rows are added and nothing is said.
3. **Given** another pack changed several times, **When** "Load more" is pressed after each change, **Then** the same each time.

### Edge Cases

- Whether the pack changed cannot be found out, because Charter does not answer or refuses that question: no row is added, the reason stands below the list, and "Load more" asks for the same page again.
- The pack was removed: Charter refuses the page itself, as today.
- The fingerprint is missing. The contract promises it with every page, so this takes a proxy that drops it. The revision alone then decides, which is weaker by the moment between two requests. Nothing is held back and nothing is said only because it is missing.
- The pack changes while the page finds out: the rows are not added. The sentence says "may", which is true then.
- The revision of the first page cannot be found out: the page asks about it at once when the facts were not read from the same state of all packs, and that question fails, or something changes before it is answered. When the facts are read later and still are of the state that the first page is of, its revision is known after all. Later pages are still added as long as nothing has changed since the first page. After any change, also one of another pack only, they are not, and the sentence says "may". This is the only way in which it can be said although this pack is the same.
- The pack is replaced and put back before "Load more" is pressed: it is the same revision, so the rows are added.
- The pack is replaced, and put back between a later page and the question that follows it at once: rows of the other revision are added without a word. It takes two opposite changes, the second within one request. A stricter check would speak of a change when another pack changed, so this is accepted.
- Another kind is chosen in the filter after the pack was replaced: a new list begins, with rows of the new revision only. That the facts above it are still the old ones is so today, and is reported on its own.
- The filter is changed while the sentence is shown: it goes, as today.
- The list of an activation: Charter refuses its places after a change, so nothing changes there.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | One revision | As a person, I want the list of a pack to hold rows of one revision only. | High | Open | [fix] | no |
| FR-002 | Say it and lead on | As a person, I want to read that the pack may have changed meanwhile and have one button that reads the list again. | High | Open | [fix] | no |
| FR-003 | Facts of the same age | As a person, I want what the page says elsewhere about the pack to be read again with the list. | High | Open | [fix] | no |
| FR-004 | No false word | As a person, I want "Load more" to go on without a word when this pack did not change, whatever happened to others. | High | Open | [ratchet] | yes, paired with FR-001 |
| FR-005 | Fail closed | As a person, I want no row added while it is unknown whether it belongs to the list, and the reason shown. | High | Open | [fix] | no |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Red first | 100% of the tests for FR-001, FR-002, FR-003 and FR-005 fail on the unfixed code on the assertion they are about. Tests that pass there are guards, each proved by a break. | Quality | High | Open |
| NFR-002 | Few requests | 0 further requests when the fingerprint did not change. Otherwise at most 1 for each later page, at most 1 when a list is begun, and 0 that repeat by themselves. | Performance | High | Open |
| NFR-003 | Existing tests | 0 tests skipped, weakened or deleted. | Reliability | High | Open |
| NFR-004 | Works with the open changes | Merged with the open branches, 0 tests fail that do not fail without this branch. | Compatibility | High | Open |
| NFR-005 | Accessible | axe finds 0 new violations with the sentence on screen, in light and dark, and the focus is never on the body after a press of the button. | Accessibility | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | One state | The end is the state and the button that `claude/mission-load-more-after-change` gives a list that lost its place, not a second one. | Technical | High | Open |
| C-002 | True words | The page does not say that Charter refused or does not go on, because here it did neither. | Product | High | Open |
| C-003 | Documentation follows | `docs/architecture.md` changes in the same commit. | Documentation | High | Open |
| C-004 | No new dependency | None is added. | Technical | High | Open |

## Success Criteria

### Measurable Outcomes

- **SC-001**: With the fingerprint that the contract promises, in 0 cases does the list of a pack hold rows of two revisions, save when the pack is put back between a page and the question about it (see the edge cases). Today every later page after a replacement does that. — [fix] · no-op passable: no
- **SC-002**: After a replacement, 1 press below the list shows the new revision above and in the list. — [fix] · no-op passable: no
- **SC-003**: After changes to other packs only, the sentence is shown 0 times, save when the revision of the first page could not be found out (see the edge cases). — [ratchet] · no-op passable: yes, paired with SC-001

## Assumptions

- Two reads with the same fingerprint saw the same files of every pack. The contract says so, and Charter's code does so.
