# Mission Specification: Filter choices that Charter answers

**Mission Branch**: `claude/mission-filter-choices`
**Created**: 2026-12-29
**Status**: Implemented
**Input**: Two bugs of open-kitty/pack-composer: #41 "The State filter of an activation offers choices Charter refuses" and #45 "The Kind filters say nothing when Charter cannot answer which kinds exist". The orchestrator's brief replaces the discovery interview: it states the goals, the limits and the proof wanted.

## Intent Summary

- **Actor**: a person who filters what an activation puts in force, or what a pack holds.
- **Trigger**: they open the State filter; or Charter cannot list the kinds when the page opens.
- **Outcome**: every state on offer gets an answer. A Kind filter without kinds says why, and offers to ask again.
- **Rule that always holds**: the page names only states Charter gave. The list works without the filters.

## Terms

- **Summary**: the six counts Charter answers with the unfiltered effective set: `active`, `inactive`, `excluded`, `required`, `locked`, `skipped`.
- **State**: `active`, `inactive` or `excluded`, the values Charter's list can be asked for (`EffectiveArtifactState` in its contract).
- **Kinds**: Charter's answer to which kinds exist (`/offering/kinds`).

## User Scenarios & Testing

### User Story 1 - Every state on offer gets an answer (Priority: P1)

A person opens the State filter of an activation. It offers "every state" and the three states. Whichever they choose, Charter lists the artefacts in it or says there are none.

**Why this priority**: three of the six choices always end in a refusal, and the person did nothing wrong.

**Independent Test**: answer a summary as a running Charter does, choose each state in turn, and see no request Charter refuses.

**Acceptance Scenarios**:

1. **Given** a summary with all six counts, **When** the State filter is opened, **Then** it offers "every state", `active`, `inactive` and `excluded`, and nothing else.
2. **Given** the same, **When** the page is shown, **Then** all six counts stand above the list.
3. **Given** a chosen state that a later summary leaves out or that cannot be read, **When** the page reads again, **Then** the filter still shows it, as it does since the change this mission builds on.

### User Story 2 - A Kind filter without kinds says why (Priority: P1)

A person opens a pack, or an activation, while Charter cannot list the kinds. At the Kind filter the page says that the kinds could not be read and why. The list below shows every kind and can be used. The person asks again; the kinds come, and they choose one.

**Why this priority**: the page says "there are no kinds" when it does not know.

**Independent Test**: refuse the kinds, then answer them, and use the list and the filter at each step.

**Acceptance Scenarios**:

1. **Given** Charter refuses to list the kinds, **When** either page is opened, **Then** Charter's refusal stands at the filter with a way to ask again, and the list shows its rows.
2. **Given** Charter, the host or the network cannot answer, **When** either page is opened, **Then** the filter says so with a way to ask again, and the list shows its rows.
3. **Given** the kinds are still being read, **When** either page is opened, **Then** the filter says that they are being read, and the list does not wait.
4. **Given** scenario 1 or 2, **When** the person asks again and Charter answers, **Then** the message goes, the kinds can be chosen, and a keyboard user is not thrown back to the top of the page.
5. **Given** scenario 1 or 2, **When** asking again fails too, **Then** the page says while it asks, and then that and why it failed again, and focus stays on the button.
6. **Given** scenario 1 or 2 on an activation, **When** the page reads again ("Read again", or after a write) and Charter answers, **Then** the message goes, because it is no longer true, and focus stays where it is.

### Edge Cases

- Charter lists no kind the filter is for: that is an answer. The filter offers "every kind" and says nothing more.
- The kinds were read: "Read again" does not read them a second time, as today, so a chosen kind cannot leave the filter.
- The summary cannot be read: the State filter offers the chosen state and "every state", as today. That it does not say why is older and not in this mission.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | Only states are offered | As a person filtering an activation, I want the State filter to offer only what Charter can be asked for. | High | Done | [fix] #41 | no |
| FR-002 | The six counts stay | As a person reading an activation, I want Charter's whole summary above the list, as today. | High | Done | [ratchet] #41 | yes, paired with FR-001 |
| FR-003 | Unread kinds are said | As a person filtering by kind, I want to see at the filter that the kinds were refused or could not be had, and why. | High | Done | [fix] #45 | no |
| FR-004 | Ask again | As a person filtering by kind, I want to ask for the kinds again and keep my place on the page. | High | Done | [fix] #45 | no |
| FR-005 | Reading is said | As a person filtering by kind, I want the filter to say that the kinds are being read. | Medium | Done | [fix] #45 | no |
| FR-006 | The list does not wait | As a person reading a pack or an activation, I want the list to work whatever became of the kinds. | High | Done | [ratchet] #45 | yes, paired with FR-003 |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Red first | 100% of the tests of a defect fail on the unfixed code on the assertion they are about. Tests that pin what already works are guards, listed as such and each proved by a break. | Quality | High | Done |
| NFR-002 | Existing suites pass | All 85 web UI tests and all 39 host tests still pass unedited, those of the State filter included. | Reliability | High | Done |
| NFR-003 | Merges with the open changes | The branch is merged with the open pull request branches, each conflict is resolved and described, and web UI tests, host tests and browser accessibility checks show no failure this mission causes. | Compatibility | High | Done |
| NFR-004 | Seen in a browser | Both repairs are seen in Chromium against a running Charter 0.1.0-rc.10, and axe finds nothing new in the new states in light and dark, judged on the merged tree. | Quality | High | Done |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | New test files | Tests go into new spec files whose names the open branches do not use. | Compatibility | High | Done |
| C-002 | One commit per bug | One product commit for each bug, each green by itself. | Process | High | Done |
| C-003 | Documentation follows | `docs/architecture.md` changes in the commit that changes the behaviour. | Documentation | High | Done |
| C-004 | No new dependency | None is added. | Technical | High | Done |
| C-005 | Neighbours left alone | The Packs tab, the top bar and the Register page do not change. | Process | High | Done |

## Success Criteria

### Measurable Outcomes

- **SC-001**: A running Charter answers 200 to each of the choices of the State filter. — [fix] · no-op passable: no
- **SC-002**: On both pages, 0 of the states reading, refused and unavailable of the kinds look like "there are no kinds". — [fix] · no-op passable: no

## Assumptions

- Out of scope: other reads that fail without a word, and the wording of the shared messages.
