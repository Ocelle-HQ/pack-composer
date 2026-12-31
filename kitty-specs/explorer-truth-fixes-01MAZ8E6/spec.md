# Mission Specification: Explorer truth fixes

**Mission Branch**: `claude/mission-explorer-fixes`
**Created**: 2026-12-28
**Status**: Implemented
**Input**: Three issues of open-kitty/pack-composer: #24 "Registration form sends an archive it no longer shows", #27 "An activation called `new` cannot be opened", #28 "A list stops at an empty first page, even when Charter has more". A fourth defect, found while grounding and without an issue, was added by the operator: a list of activations that Charter could not read is called empty. The orchestrator added the same fault on "New activation", where refused pack closures were passed over. The orchestrator's brief replaces the discovery interview: it states the goals, the limits and the proof wanted.

## Intent Summary

- **Actor**: a person who registers packs, opens activations and reads lists in Pack Composer.
- **Trigger**: they switch the source of a registration back and forth, open an activation whose id is `new`, or read a list whose first page is empty while Charter has more.
- **Outcome**: what is sent is what the form shows; an activation called `new` opens like any other; a list says it is empty only when Charter has nothing more to give; what Charter could not read or refuses is shown, not passed over.
- **Rule that always holds**: nothing is written that the person did not see, and nothing is read or sent again by itself.

## User Scenarios & Testing

### User Story 1 - The form sends what it shows (Priority: P1)

A person fills in "A pack of your own", chooses an archive, looks at another source and comes back. The file field is empty, so nothing can be sent until they choose a file again.

**Why this priority**: it can write something to Charter that the person did not see, the costliest failure the project charter names.

**Independent Test**: choose an archive, switch to "Git repository" and back; neither action is offered until a file is chosen, and then that file is the one sent.

**Acceptance Scenarios**:

1. **Given** a pack id and a chosen archive, **When** the source is switched to another one and back, **Then** the file field is empty and neither Preview nor Register is offered.
2. **Given** that state, **When** another archive is chosen, **Then** both are offered and the request carries that archive.
3. **Given** a registration that is still being followed, **When** a second one is refused by the page because the held revision cannot be read, **Then** the refusal stays on screen, whatever Charter later answers about the first, and the first is no longer read.

### User Story 2 - An activation called `new` opens (Priority: P1)

A person opens an activation called `new`, created outside Pack Composer, and views, changes or deletes it like any other.

**Why this priority**: such an activation is out of reach today.

**Independent Test**: go to the address of the activation `new`; its page opens and asks Charter for it. Go to "New activation"; the create page opens.

**Acceptance Scenarios**:

1. **Given** an activation with the id `new`, **When** it is opened from the list, by its address, or after it was created, **Then** its page shows, under that id.
2. **Given** the list of activations or a finished registration, **When** the link to create an activation is followed, **Then** the create page shows.
3. **Given** any id an activation can have, **When** its address is built, **Then** it is not the address of the create page.

### User Story 3 - A list is empty only when it is (Priority: P2)

A person reads the artefacts of a pack or what is in force under an activation. Charter's first page holds no items but names a next page. The list says that there is more and offers to load it.

**Why this priority**: the page would claim something Charter did not say. Whether Charter ever answers this is unknown; its paging allows it.

**Independent Test**: answer the first page with no items and a next page; the list does not say it is empty, and "Load more" shows the items of the next page.

**Acceptance Scenarios**:

1. **Given** a first page without items that names a next page, **When** it is shown, **Then** the page does not say the list is empty, says that there is more, and offers "Load more".
2. **Given** that state, **When** more is loaded and holds items, **Then** the items show.
3. **Given** that state, **When** the last page is loaded and there was no item at all, **Then** the list shows as empty.
4. **Given** a first page without items and without a next page, **When** it is shown, **Then** the list shows as empty, as today.

### User Story 4 - Unreadable is not empty (Priority: P2)

A person opens the list of activations. Charter stores some but could read none of them. The page says how many could not be read, not that there are none.

**Why this priority**: the page claims the opposite of what Charter answered.

**Independent Test**: answer the list with no item and two unreadable ones; the page says that two could not be read and does not say that there are none.

**Acceptance Scenarios**:

1. **Given** no readable and two unreadable activations, **When** the list is shown, **Then** it says Charter could not read two, does not say that there are none, and shows no table without rows.
2. **Given** neither, **When** the list is shown, **Then** it says that Charter stores no activation yet, as today.
3. **Given** an offering with no pack but a refused closure, **When** "New activation" is shown, **Then** it shows the refusal, does not say that there are no packs, and shows no choice without rows.

### Edge Cases

- Choosing the source that is already chosen keeps the file.
- The pack id and the text fields keep what was typed when the source changes: the form shows them again.
- An earlier registration can be waiting for acceptance or for a status read when a later one is refused by the page. Charter still finishes it; only the page stops following.
- An address `/activations/new` kept from before now means the activation `new`; if Charter holds none, its refusal shows.
- A later page can be refused or unanswered while no item is shown: the list still does not say it is empty, and the same page can be asked for again.
- Charter can say that a next page exists and name no cursor for it. The list then says that there is more and offers no "Load more", because nothing can be asked for. It does not say it is empty.
- Several empty pages in a row: each further one is read only when the person asks.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | A file is sent only while it is shown | As a person registering a pack, I want the chosen archive forgotten when its field goes, so that nothing is sent until I choose a file the form shows. | High | Done | [fix] #24 | no |
| FR-002 | A refused submission stays | As a person registering a pack, I want a submission the page refuses to end the following of an earlier one, so that a late answer never replaces the refusal. | High | Done | [fix] #24 | no |
| FR-003 | The activation `new` opens | As a person, I want an activation called `new` to open, change and be deleted like any other. | High | Done | [fix] #27 | no |
| FR-004 | The create page has its own address | As a person, I want the create page at an address no activation id can take, with every link leading there. | High | Done | [fix] #27 | no |
| FR-005 | An unfinished list is not called empty | As a person reading a list, I want an empty first page that names a next page to say that there is more and let me load it. | High | Done | [fix] #28 | no |
| FR-006 | An empty list is called empty | As a person reading a list, I want it to say so when Charter gave no item and has no further page, on the first page or after the last. | High | Done | [fix, ratchet] #28 | first page: yes, paired with FR-005 |
| FR-007 | Unreadable activations are not called none | As a person reading the list of activations, I want it to say how many Charter could not read, also when it could read none. | High | Done | [fix] added by the operator | no |
| FR-008 | Refused packs are not called none | As a person creating an activation, I want to see the pack closures Charter refuses, as the offering shows them, also when no pack is left to build on. | High | Done | [fix] added by the orchestrator | no |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Red first | 100% of the tests of a defect fail on the unfixed code on the assertion they are about. Tests that pin what already works (another file is sent once chosen, the chosen source keeps its file, an empty list says so) are guards and are listed as such in the proof. | Quality | High | Open |
| NFR-002 | Existing suites pass | All 77 web UI tests and all 20 host tests still pass unedited. | Reliability | High | Open |
| NFR-003 | Merges with the open changes | The branch merges with the three open pull request branches together with 0 conflicts, and all their tests and browser accessibility checks pass on the merged tree, with the one follow-up edit the route needs. The new state of FR-005 is checked with axe on both pages, in both themes. | Compatibility | High | Open |
| NFR-004 | No reading ahead | 0 further pages are read without the person asking. | Reliability | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | Out of bounds | `ui/markdown-content.ts` is not touched: another mission changes it. | Scope | High | Open |
| C-002 | New test files | Tests go into new spec files whose names the open branches do not use. | Compatibility | High | Open |
| C-003 | One commit per issue | The pull request branch holds one product commit for each issue and one for FR-007 and FR-008, each green by itself. | Process | High | Open |
| C-004 | Documentation follows | `docs/architecture.md` changes in the commit that changes the behaviour it describes. | Documentation | High | Open |
| C-005 | No new dependency | None is added. | Technical | High | Open |

## Success Criteria

### Measurable Outcomes

- **SC-001**: After switching source and back, 0 requests can be sent until a file is chosen. — [fix] · no-op passable: no
- **SC-002**: The activation `new` and the create page each open at their own address. — [fix] · no-op passable: no
- **SC-003**: On both pages with a paged list, an empty first page with a next page leads to its items in one press. — [fix] · no-op passable: no
- **SC-004**: With only unreadable activations, or only refused closures, 0 pages say that there are none. — [fix] · no-op passable: no

## Assumptions

- Keeping the chosen file and showing its name beside an empty field was considered. A browser cannot put a file back into its field, so forgetting it is the only way the form shows what it sends.
- Accepted: once a refused submission ends following, the page does not say how the earlier registration ended. Charter still finishes it, as when a new request replaces an old one.
- The address of the create page, the new meaning of `/activations/new` and the sentence for an unfinished list are visible choices. The orchestrator's brief leaves the look of the repairs to this mission; the pull request text names all three.
- The open axe change lists the create page by its path. Whichever of the two branches is merged second makes the one edit; the pull request text spells it out.
- Out of scope: the host answers 404 when the page of an id with a dot is loaded directly, and "Load more" loses the focus when it goes, as it does today.
- An activation id fills exactly one segment of the address; a slash in it is escaped.
- A redirect from the old create address is not possible: that address belongs to the activation `new`.
- FR-002 cannot be reached from the page today, because the form is disabled while a registration is followed. It is a guarantee of the feature state and is tested there.
