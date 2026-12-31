# Mission Specification: Refused packs on the Packs tab

**Mission Branch**: `claude/mission-refused-roots`
**Created**: 2026-12-29
**Status**: Implemented
**Input**: "The packs it builds on" is an empty list without a reason when Charter refuses every pack (issue #44 of open-kitty/pack-composer). The orchestrator's brief replaces the discovery interview: it states the goal, the limits and the proof wanted.

## Intent Summary

- **Actor**: a person who changes the packs an activation builds on.
- **Trigger**: they open the Packs tab while Charter refuses some or all of the packs it holds, or offers none.
- **Outcome**: the tab shows which pack closures Charter refuses and why, above the packs to choose from. When Charter offers nothing and refuses nothing, it says so.
- **Rule that always holds**: a save never drops a pack from the activation that the person did not take out.

## Terms

- **Offering**: Charter's answer with the packs it holds and can compose, and the pack closures it refuses.
- **Refused closure**: a pack with what it depends on that Charter refuses to compose, with Charter's reason.
- **Root pack**: a pack the activation's stored document names.
- **Chooser**: the list of boxes headed "Build on".

## User Scenarios & Testing

### User Story 1 - See why there is nothing to build on (Priority: P1)

A person opens the Packs tab. Charter refuses every pack it holds. Below "The packs it builds on" they read which closures Charter refuses and its reason for each. There is no empty chooser and no button that cannot be used.

**Why this priority**: today the person sees a heading, "Build on" and a disabled button. An empty list without a reason looks like an answer Charter did not give.

**Independent Test**: answer the offering with refused closures only and read the section.

**Acceptance Scenarios**:

1. **Given** an offering with only refused closures, **When** the tab is opened, **Then** the section shows each with Charter's reason, and neither a chooser nor the message that there are none.
2. **Given** an offering with packs and refused closures, **When** the tab is opened, **Then** the refused closures stand above the chooser, which lists every pack on offer.
3. **Given** an offering with neither, **When** the tab is opened, **Then** the section says that Charter holds no packs to build on, and shows no chooser.
4. **Given** Charter refuses to read the offering, **When** the tab is opened, **Then** its refusal is shown and named as that of the offering.

### User Story 2 - A save keeps what is not shown (Priority: P1)

A root pack of the activation is refused, or no longer on offer. The chooser has no box for it. The person adds another pack and saves.

**Why this priority**: a pack that goes without the person having seen it is the costliest failure of the project charter.

**Independent Test**: store such a root pack, add a pack, save, and read what is sent.

**Acceptance Scenarios**:

1. **Given** a root pack that is refused or not in the offering, **When** the person adds a pack and saves, **Then** the document sent still names that root pack, at its place and with all the document said of it.

### Edge Cases

- `refusedClosures` is missing from the answer: the same as an empty list.
- The only root pack is refused and nothing is on offer: the reason is shown and nothing can be saved, so nothing can be lost. Charter then refuses to read the activation too, so this is seen only when the activation was read before and the offering after.
- Other packs are refused and the activation is fine: the common case.
- The chooser counts a root pack without a box among the chosen ones, and the person cannot take it out. That is a fault of its own and older than this change; it is reported, not repaired here.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | Refused closures are shown | As a person changing the packs of an activation, I want to see each pack closure Charter refuses and why, also when other packs are on offer. | High | Done | [fix] #44 | no |
| FR-002 | No chooser without packs | As a person, I want no empty list and no dead button when Charter offers no pack. | High | Done | [fix] #44 | no |
| FR-003 | None is said | As a person, I want to be told when Charter offers no pack and refuses none. | High | Done | [fix] #44 | no |
| FR-004 | Same words as "New activation" | As a person, I want the two places where I choose packs to build on to read alike, also when Charter refuses to read the offering. | Medium | Done | [fix] #44 | no |
| FR-005 | A save keeps root packs without a box | As a person, I want a save to keep every root pack I did not take out. | High | Done | [ratchet] #44 | yes, paired with FR-001 |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Red first | Every test of behaviour the fix adds fails on the unfixed code on the assertion it is about. The three guards (no word of refusal when Charter refuses none; FR-005, two tests) are proved by breaks. | Quality | High | Done |
| NFR-002 | Existing suites pass | All 77 web UI tests and all 20 host tests still pass unedited. | Reliability | High | Done |
| NFR-003 | Merges with the open changes | The branch merges with the 11 open pull request branches together with 0 conflicts of its own, and no test fails there that does not fail without it. | Compatibility | High | Done |
| NFR-004 | Accessible | axe finds 0 problems on the Packs tab in each of the four cases (only refusals, both, neither, offering refused), in light and dark. | Accessibility | High | Done |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | Only the Packs tab | In `activation.page.ts` only the Packs tab changes, and what it imports. | Compatibility | High | Done |
| C-002 | Same way as the open change | The repair follows the open change for "New activation": same parts, same order, same words, same rule for empty. | Consistency | High | Done |
| C-003 | Documentation follows | `docs/architecture.md` changes in the same commit, at a place no open branch changes. | Documentation | High | Done |
| C-004 | No new dependency | None is added. | Technical | High | Done |

## Success Criteria

### Measurable Outcomes

- **SC-001**: In 100% of answers with refused closures the section shows Charter's reason for each. — [fix] · no-op passable: no
- **SC-002**: In 0 cases does the section show a chooser without a pack. — [fix] · no-op passable: no
- **SC-003**: 0 root packs without a box are missing from what a save sends. — [ratchet] · no-op passable: yes, paired with SC-001

## Assumptions

- The words for "none" are those "New activation" uses today: "Charter holds no packs to build on yet."
- The closure of the activation, shown above in the same tab, is not touched.
- Out of scope: showing a root pack without a box, and reading the offering again with "Read again". Both are reported as bugs of their own.
