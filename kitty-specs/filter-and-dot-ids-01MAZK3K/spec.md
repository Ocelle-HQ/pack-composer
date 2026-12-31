# Mission Specification: Filter agreement and ids with a dot

**Mission Branch**: `claude/mission-filter-and-dot-ids`
**Created**: 2026-12-29
**Status**: Implemented
**Input**: Two issues of open-kitty/pack-composer: #31 "The State filter shows 'every state' while the list is still filtered" and #32 "Pages for ids with a dot give a 404 when loaded or reloaded". The orchestrator's brief replaces the discovery interview: it states the goals, the limits and the proof wanted, and leaves the look of the repairs to this mission.

## Intent Summary

- **Actor**: a person who reads and changes an activation in Pack Composer, or who opens one of its pages by address.
- **Trigger**: the state they filter by leaves Charter's summary, or the summary cannot be read; or they load or reload the page of an id that holds a dot.
- **Outcome**: the State filter always shows the state the list asks for, and "every state" can always be chosen; every address of an activation, a pack or an artefact gives the page.
- **Rule that always holds**: the page names only states Charter gave, and never a count Charter did not give. The host stays as strict about paths as it is.

## Terms

- **Summary**: the counts by state that Charter answers with the unfiltered effective set.
- **Chosen state**: the state the person picked in the State filter; the list asks Charter for it.
- **Page address**: an address the interface has a page for: a pack, an activation, or an artefact of either.
- **Asset**: a file of the built interface.

## User Scenarios & Testing

### User Story 1 - The filter shows what the list asks for (Priority: P1)

A person filters an activation by `inactive` and reactivates the last inactive artefact. The page reads again. The filter still says `inactive`, as the list does, and the person chooses "every state" to see all of them.

**Why this priority**: the page shows a state of affairs that is not so, and offers no way back.

**Independent Test**: choose a state, let the next summary leave it out, and compare the filter with the last request for the list; then choose "every state" and see an unfiltered request.

**Acceptance Scenarios**:

1. **Given** a chosen state, **When** a change is made after which the summary no longer names it, **Then** the filter shows that state and the list asks for it.
2. **Given** a chosen state, **When** "Read again" brings a summary without it, **Then** the same holds.
3. **Given** a chosen state, **When** the summary is refused or unavailable on a new read, **Then** the same holds.
4. **Given** any of these, **When** "every state" is chosen, **Then** the filter shows it and the list asks for every state.
5. **Given** any of these, **When** another state the summary names is chosen, **Then** the filter shows it, the list asks for it, and the state Charter no longer names is not offered any more.

### User Story 2 - A page with a dot in its id loads (Priority: P1)

A person reloads the page of the activation `my.project`, or opens a link to the artefact `a.b`. The page shows.

**Why this priority**: the page exists and works when reached from inside, and fails on reload or from a link.

**Independent Test**: ask the host for the addresses in the issue; each answers with the page.

**Acceptance Scenarios**:

1. **Given** an id that holds a dot or ends like a file name (`notes.js`), **When** the address of an activation, a pack, a pack's artefact or an activation's artefact is loaded, **Then** the host answers with the page.
2. **Given** an address of a file the interface does not have, at the top, in `media/` or in `assets/`, **When** it is loaded, **Then** the host answers 404 `host_not_found`.
3. **Given** a path that climbs, holds an encoded slash or backslash with a file name, or leaves the folder of the interface, **When** it is loaded, **Then** the host answers as it does today.

### Edge Cases

- Charter counts the state as 0 instead of leaving it out: it is in the summary, so nothing changes. Which of the two a running Charter does is not known; both work.
- The person goes from one activation to another while a state is chosen: the choice stays, as today, and the filter shows it while the new summary is read.
- Charter names the state again later: it stands once in the filter, at Charter's place.
- The strip that shows the summary's counts shows only what Charter answered. The chosen state gets no count there.
- An address below `packs` or `activations` that has no page (`/packs/a/b.js`) still gives 404.
- An address with a slash at its end gives the page, as it does today for an id without a dot.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | The filter keeps the chosen state | As a person filtering an activation, I want the State filter to show the state the list asks for, whatever the summary says now. | High | Done | [fix] #31 | no |
| FR-002 | Back to every state | As a person filtering an activation, I want "every state" to be there to choose whenever a state is chosen, and to lift the filter. | High | Done | [fix] #31 | no |
| FR-003 | Page addresses with a dot load | As a person, I want the address of an activation, a pack or an artefact to load whatever dots its id holds. | High | Done | [fix] #32 | no |
| FR-004 | A missing asset is missing | As a person using the interface, I want a missing file of the build answered with 404, never with the page, so that a broken build shows as such. | High | Done | [ratchet] #32 | yes, paired with FR-003 |
| FR-005 | Paths stay strict | As the operator of the host, I want its refusals of climbing paths, encoded separators and paths outside its folder unchanged. | High | Done | [ratchet] #32 | yes, paired with FR-003 |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Red first | 100% of the tests of a defect fail on the unfixed code on the assertion they are about. Tests that pin what already works are guards, listed as such and each proved by a break. | Quality | High | Done |
| NFR-002 | Existing suites pass | All 77 web UI tests and all 20 host tests still pass unedited. | Reliability | High | Done |
| NFR-003 | Merges with the open changes | The branch merges with the five open pull request branches together with 0 conflicts, and web UI tests, host tests and browser accessibility checks pass on the merged tree, with the known edit of the create page's address. | Compatibility | High | Done |
| NFR-004 | Seen in a browser | Both repairs are seen working in Chromium: #31 with fixture answers, #32 through the host over a production build. | Quality | High | Done |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | New test files | Tests go into new spec files whose names the open branches do not use. | Compatibility | High | Done |
| C-002 | One commit per issue | One product commit for each issue, each green by itself. | Process | High | Done |
| C-003 | Documentation follows | `docs/architecture.md` changes in the commit that changes the behaviour, at places no open branch changes. | Documentation | High | Done |
| C-004 | No new dependency | None is added. | Technical | High | Done |

## Success Criteria

### Measurable Outcomes

- **SC-001**: In all three cases of #31 the filter and the last request for the list name the same state, and one choice leads back to every state. — [fix] · no-op passable: no
- **SC-002**: The three addresses of #32 and an id that ends like a file name each answer with the page. — [fix] · no-op passable: no
- **SC-003**: 0 missing files of the build are answered with the page. — [ratchet] · no-op passable: yes, paired with SC-002

## Assumptions

- The chosen state is kept, not dropped. Dropping it would change what the person asked for without a word, and after a failed read it would rest on no answer at all.
- The filter offers a word Charter gave earlier and the person chose. No state is invented.
- The Kind filter does not have this fault: the kinds are read once and never again.
- Out of scope: an id with a slash. The host refuses to forward an encoded slash, so no page could show it anyway.
- Out of scope: the development server on port 4200, which the issue does not mention.
