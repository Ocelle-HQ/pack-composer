# Mission Specification: Only readable items are links

**Mission Branch**: `claude/mission-readable-links`
**Created**: 2026-12-29
**Status**: Ready
**Input**: Issue #36 of open-kitty/pack-composer: "An activation's list turns every item into a link, also anti-patterns, for which Charter has no page." The orchestrator's brief replaces the discovery interview: it states the expected behaviour, the direction of the repair, the limits and the proof wanted.

## Intent Summary

- **Actor**: a person who inspects an activation or a pack in Pack Composer.
- **Trigger**: they follow the name of an item in an activation's list, or choose a kind in a pack's filter.
- **Outcome**: what is offered leads to something Charter shows. An item Charter has nothing to show for is plain text; no choice of a Kind filter ends in a refusal.
- **Rule that always holds**: Charter's own answer says what can be read. Pack Composer keeps no list of kinds.

## Terms

- **Item**: one artefact in the list of an activation.
- **Readable**: Charter's answer for the item carries the link `effective-artifact`, the read of that artefact under the activation.
- **Listed kind**: a kind whose row in Charter's kinds carries the link `artifacts`, the list of that kind in a pack.
- **Filter word**: the row's `artifactKind`, which the contract names as the value the pack's Kind filter takes. For a glossary it is `glossary`, while the row's `kind` is `glossary_context`.

## What Charter answers

Read from the contract at `service-v0.1.0-rc.10` and from that release running with Open Packs `v0.4.0`; [research.md](research.md) has the figures.

- With `general-purpose`, 145 of 445 items carry no link. All are anti-patterns, and the read of each is refused with `404 kind_not_found`. With every pack it is 276 of 715: 271 anti-patterns and 5 step enhancements.
- Every item with the link can be read, and no item without it can.
- A pack's list refuses five kinds that Charter calls artefacts: anti-pattern, template, guard, lifecycle and step enhancement. Their rows carry no `artifacts` link.
- An activation's list accepts the kinds anti-pattern and step enhancement.
- Both lists refuse `glossary_context` with a `400` and accept `glossary`, the word both lists show for such an item.

## User Scenarios & Testing

### User Story 1 - A name is a link only when it leads somewhere (Priority: P1)

A person looks through what is in force. The names of directives and tactics are links. The names of anti-patterns are plain text: nothing to click, nothing to reach with the keyboard, no sign of a link when the pointer is on them.

**Why this priority**: a third of the links of an ordinary activation end in a refusal.

**Independent Test**: show an activation whose answer has items with and without the link; compare the links in the list with the answer.

**Acceptance Scenarios**:

1. **Given** an item with the link `effective-artifact`, **When** the list is shown, **Then** its name is a link to Pack Composer's own page of that artefact under the activation.
2. **Given** an item without that link, **When** the list is shown, **Then** its name is there as plain text and is no link.
3. **Given** an anti-pattern whose answer does carry the link, **When** the list is shown, **Then** its name is a link. No kind is treated apart.
4. **Given** both sorts of names, **When** the list is shown and no pointer is on it, **Then** the links are underlined and the plain names are not.
5. **Given** an anti-pattern without the link, **When** the person selects, unselects, excludes or reactivates it, **Then** the intention is sent to Charter as before.

### User Story 2 - A pack's filter offers only kinds Charter lists (Priority: P2)

A person filters the artefacts of a pack by kind. Each kind that Charter lists for no pack is absent from the filter, so no such choice ends in a refusal.

**Why this priority**: the same fault, seen less often: the page offers what Charter's answer says it does not serve.

**Independent Test**: answer the kinds as Charter does; compare the options with the rows that carry the link.

**Acceptance Scenarios**:

1. **Given** Charter's kinds, **When** the pack page is shown, **Then** its filter offers the kinds with the link `artifacts`, in Charter's order, and no other.
2. **Given** the same kinds, **When** an activation's page is shown, **Then** its filter still offers the anti-pattern, which Charter accepts there.

### User Story 3 - Glossaries can be filtered (Priority: P2)

A person chooses the glossaries in the Kind filter of a pack or an activation and sees them. The filter names them `glossary`, as the list does.

**Why this priority**: today that choice always ends in a refusal, so nobody can filter by glossary. It was found while checking the filters; the orchestrator took it into the mission as a commit that can be taken out alone.

**Independent Test**: choose the glossary option on each page and compare what is asked of Charter with the row's filter word.

**Acceptance Scenarios**:

1. **Given** Charter's kinds, **When** the filter of a pack or an activation is shown, **Then** it offers `glossary` and not `glossary_context`.
2. **Given** that option, **When** it is chosen, **Then** Charter is asked for the kind `glossary`.

### Edge Cases

- An item whose `_links` is there without `effective-artifact`: plain text.
- An item's pack stays a link in both cases: Charter shows the pack.
- Someone opens the address of an anti-pattern directly: Charter's refusal is shown as it came, as today.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | Link only what can be read | As a person looking at an activation, I want an item's name to be a link only when Charter's answer carries the link to read it, so that no link ends in a refusal. | High | Open | [fix] | no |
| FR-002 | Readable items keep their link | As a person looking at an activation, I want every readable item to lead to Pack Composer's page of it, as before. | High | Open | [ratchet] | yes, paired with FR-001 |
| FR-003 | Intentions stay | As a person who administers an activation, I want to select, unselect, exclude and reactivate an item that is no link. | High | Open | [ratchet] | yes, paired with FR-001 |
| FR-007 | The difference is visible | As a person who looks at the list, also by touch, I want the names that are links to be underlined at rest, so that I can tell them from plain names. | High | Open | [fix] | no |
| FR-004 | Offer only listed kinds | As a person looking at a pack, I want its Kind filter to offer only kinds whose list Charter links, so that no such choice ends in a refusal. | Medium | Open | [fix] | no |
| FR-006 | Filter by the word Charter takes | As a person who filters by kind, I want each option to send the word Charter's list takes for that kind, on both pages, so that glossaries can be filtered. | Medium | Open | [fix] | no |
| FR-005 | The stand-in answers as Charter does | As a developer, I want the fixtures to carry `_links` on items and kinds as Charter does, with an item and kinds that have none, so that a page that ignores them fails its tests. | Medium | Open | [fix] | no |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Red first | 100% of the tests of a defect fail on the unfixed code on the assertion they are about. Tests that pin what works are listed as guards, each proved by a break. | Quality | High | Open |
| NFR-002 | Existing suites pass | All 77 web UI tests and all 20 host tests pass unedited. | Reliability | High | Open |
| NFR-003 | Merges with the open changes | The branch merges with the six open pull request branches and the mission on the page of a mission type with 0 conflicts of its own, and all tests pass on the merged tree. | Compatibility | High | Open |
| NFR-004 | Seen with a real Charter | In Chromium against the released Charter, 0 of the links in the list of `general-purpose` end in a refusal, and an anti-pattern can be selected and excluded. | Quality | High | Open |
| NFR-005 | Accessible | axe finds 0 new violations on the pages of an activation and of a pack, in light and dark. | Accessibility | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | No list of kinds | No kind is named in the product code for this. If Charter later serves anti-patterns, the links appear without a change here. | Product | High | Open |
| C-002 | Own addresses | A link leads to Pack Composer's page. Charter's address is not shown, parsed or followed. | Product | High | Open |
| C-003 | One member | `charter.models.ts` changes by the one member that is missing. | Compatibility | High | Open |
| C-004 | Same cause only | Faults nearby with another cause are listed in research.md and not repaired, but for FR-006, which the orchestrator took in. | Scope | High | Open |
| C-005 | Documentation follows | `docs/architecture.md` changes in the commit that changes the behaviour, at a place no open branch changes. | Documentation | High | Open |

## Success Criteria

### Measurable Outcomes

- **SC-001**: In an activation with `general-purpose`, 300 of 445 names are links and 0 of them end in a refusal. — [fix] · no-op passable: no
- **SC-002**: In a pack's Kind filter, 0 kinds without a list in Charter are offered (5 today), and in both Kind filters 0 options end in a refusal (6 and 1 today). — [fix] · no-op passable: no
- **SC-003**: 100% of the readable items keep their link. — [ratchet] · no-op passable: yes, paired with SC-001

## Assumptions

- An item that is no link says nothing about why. Charter does not explain it in the list, and Pack Composer does not either.
- The other tables hold only links in their name column and keep their look, underlined under the pointer. This list alone mixes links and plain names, so it alone shows the difference at rest. That is about the names; the pack's name in each row is always a link and keeps its look. The orchestrator chose this on the question of the look; it is one class and can be taken out alone.
