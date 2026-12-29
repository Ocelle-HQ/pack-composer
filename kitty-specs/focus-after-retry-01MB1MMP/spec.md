# Mission Specification: Focus after asking again

**Mission Branch**: `claude/mission-focus-after-retry`
**Created**: 2026-12-29
**Status**: Draft
**Input**: "Asking again after a failed read loses the keyboard focus, and in a long list also the reason", open-kitty/pack-composer#62. The orchestrator added a bug found while it was reproduced: the first press of "Load more" loses the focus as well, also when nothing fails, open-kitty/pack-composer#63. The orchestrator's brief replaces the discovery interview: it states the bug in two halves, the expected behaviour, the limits and the proof wanted.

## Intent Summary

- **Actor**: a person who uses the keyboard, or a screen reader.
- **Trigger**: something could not be read, and they press the button that asks again; or they press "Load more".
- **Outcome**: the reason and the button stay until the answer is there. When the button then goes, the focus is on what took its place.
- **Rule that always holds**: only focus on something that the answer takes away moves, and focus on the button of a list when rows came. Focus that the person moved elsewhere, or dropped, is left alone, and the page does not scroll.

## Terms

- **Section**: a part of a page that shows one read from Charter, in one of five states.
- **Later page**: what "Load more" adds to a list.
- **Asking again**: pressing the button that a failed read offers.

## User Scenarios & Testing

### User Story 1 - Ask again for the next page of a list (Priority: P1)

A person has read 30 artefacts of a pack and presses "Load more". Charter does not answer. They press the button under the reason. The reason and the button stay, and the page says that it reads again. The artefacts come. The focus is on the first new one, and Tab goes on from there.

**Why this priority**: today the reason and the button go at once, the focus falls to the body, and the next Tab leads past all the new artefacts.

**Independent Test**: let a later page fail, ask again with the answer held back, let it come, and look at the reason, the buttons and the focus.

**Acceptance Scenarios**:

1. **Given** a later page that failed, **When** it is shown, **Then** exactly one button asks for it again.
2. **Given** the same, **When** the person asks again, **Then** the reason, the button and its focus stay, marked as being read again, until the answer is in.
3. **Given** the answer is another failure, **When** it is shown, **Then** the focus is still on the button.
4. **Given** new artefacts came, **When** they are shown, **Then** the focus is on the first of them.
5. **Given** none came, **When** that is shown, **Then** the focus is on "Load more" if there is more, and otherwise on the place after the list, which has a name.

### User Story 3 - Load more (Priority: P1)

A person presses "Load more" with the keyboard. The button stays while the page is read. When the artefacts come, the focus is on the first new one.

**Why this priority**: today the button goes at once, also when nothing fails, and the next Tab leads past all the new artefacts.

**Independent Test**: press "Load more" with the answer held back, let it come, and look at the button and the focus.

**Acceptance Scenarios**:

1. **Given** a list with a further page, **When** "Load more" is pressed, **Then** the button and its focus stay, and the page says that it is loading.
2. **Given** the same, **When** the answer comes, **Then** the focus is where story 1 has it.
3. **Given** the page could not be read, **When** the reason is shown, **Then** the focus is on the button under it.

### User Story 2 - Ask again in a section (Priority: P1)

Charter could not be reached for a section. The person presses "Try again", and Charter answers. The focus is on the section, and Tab leads to the first link in it.

**Why this priority**: today the focus falls to the body on every page, so a screen reader starts at the top of the page or says nothing.

**Independent Test**: show a section that failed, focus its button, let the answer come, and look at the focus.

**Acceptance Scenarios**:

1. **Given** the focus on the button of a section that is unavailable or refused, **When** the section becomes ready or empty, **Then** the focus is on the section, which has a name for screen readers, and the page has not scrolled.
2. **Given** the same, **When** an unavailable section becomes refused, or the other way round, **Then** the focus is on the button that asks again now.
3. **Given** the person moved the focus elsewhere or dropped it, **When** the answer comes, **Then** the focus stays as it is.

### Edge Cases

- The list is read anew while the focus is on a button below it: the reason goes, as today, and the focus stays below the list. It never goes to a row of a page that is gone. When that read fails, or the list is empty now, the focus goes where story 2 has it.
- A section is read again while the focus is on something in its content, and the content goes: the focus goes where story 2 has it.
- The button for a later page is pressed twice: one request.
- A row has no link to its artefact (an open branch shows such rows): the focus goes to the first link of that row.
- Charter names a further page of a list that is empty so far, and then has nothing: the focus goes to the section, which says so.
- A page or a part of it repairs the focus itself (the Register page, the Kind filter): the focus moves once.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | The reason stays | As a person, I want the reason why a later page failed, and the button, to stay until the next answer is in, marked as being read again. | High | Open | [fix] | no |
| FR-002 | One button | As a person, I want one button for a later page that failed, not two that do the same. | High | Open | [fix] | no |
| FR-003 | The first new artefact | As a person who uses the keyboard, I want to be on the first artefact that came after I asked again. | High | Open | [fix] | no |
| FR-004 | The section | As a person who uses the keyboard, I want to be on the section once it is answered after I asked again, or on the button that asks again now. | High | Open | [fix] | no |
| FR-005 | Focus elsewhere is left alone | As a person, I want the focus to stay where I put it, also when that is nowhere, and the page not to scroll. | High | Open | [ratchet] | yes, paired with FR-004 |
| FR-006 | "Load more" stays | As a person who uses the keyboard, I want "Load more" to stay while the page is read, and to be on the first artefact that came. | High | Open | [fix] | no |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Red first | 100% of the tests for FR-001 to FR-004 and FR-006 fail on the unfixed code on the assertion they are about. Tests that pass there are guards, each proved by a break. | Quality | High | Open |
| NFR-002 | Existing suites pass | All web UI tests of the base (105) and all 20 host tests still pass unedited. | Reliability | High | Open |
| NFR-003 | No more requests | 0 more requests to Charter than before. | Performance | High | Open |
| NFR-004 | Works with the open changes | Merged with the open branches, no test fails that does not fail without this branch, and each conflict is resolved by keeping both sides. | Compatibility | High | Open |
| NFR-005 | Accessible | axe finds nothing new on the pages of a pack, an activation and the activations, before and after asking again, in light and dark. | Accessibility | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | One repair | The focus is repaired in two places that all pages share: the frame of the sections, and what stands below a paged list. No page repairs it. | Technical | High | Open |
| C-002 | Documentation follows | `docs/architecture.md` changes in the same commit. | Documentation | High | Open |
| C-003 | No new dependency | None is added. | Technical | High | Open |

## Success Criteria

### Measurable Outcomes

- **SC-001**: In 100% of the cases where a failed read is asked for again, or a further page is asked for, with the focus on the button, the focus is never on the body afterwards. — [fix] · no-op passable: no
- **SC-002**: On both pages with a paged list, 1 press of Tab after new artefacts came leads to a link or button in or after the first new row, not past all of them. — [fix] · no-op passable: no

## Assumptions

- On a very small window the first new row can stand partly under the fixed bar at the top. That follows from not scrolling; the next Tab is in view.
- No screen reader was used. What is said was read from the browser's accessibility tree.
