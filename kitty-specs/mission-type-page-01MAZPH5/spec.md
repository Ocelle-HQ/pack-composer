# Mission Specification: The page of a mission type

**Mission Branch**: `claude/mission-mission-type-page`
**Created**: 2026-12-29
**Status**: Implemented
**Input**: Issue #35 of open-kitty/pack-composer: "The page of a mission type shows an empty state, 'Required: no' and a broken pack link." The orchestrator's brief replaces the discovery interview: it states the expected behaviour, the direction of the repair, the limits and the proof wanted.

## Intent Summary

- **Actor**: a person who inspects an activation in Pack Composer.
- **Trigger**: they open the page of a mission type under an activation, such as `/activations/my-project/mission_type/software-dev`.
- **Outcome**: the page shows what Charter answered and nothing else, and its pack link leads to the mission type in that pack.
- **Rule that always holds**: "not answered" is never shown as "no", as an empty value or as a placeholder that reads like an answer.

## Terms

- **Effective read**: Charter's answer for one artefact under one activation.
- **Standing**: what an effective read may say of the artefact: state, reason, required, policy, enforcement, revision and governance fingerprint.
- **Page address**: activation, kind and artefact id, as the address of the page names them.

## What Charter answers

Read from Charter's contract at `service-v0.1.0-rc.10` and from that release running with Open Packs `v0.4.0`; [research.md](research.md) has the answers.

| Kind | Standing in the effective read | Names the id as |
|---|---|---|
| directive, tactic, paradigm, styleguide, toolguide, procedure, agent profile, skill, glossary, routing catalog | complete; enforcement only where it applies | `artifactId` |
| mission type | none | `id` |
| asset | policy, revision and governance fingerprint; no state, reason or required | `artifactId` |

## User Scenarios & Testing

### User Story 1 - The page of a mission type tells the truth (Priority: P1)

A person opens the mission type `software-dev` from the list of what is in force. The page gives its title, the pack it comes from, its steps and its definition. It shows no state, no "Required" and no fingerprint, because Charter answered none here. They follow the pack link and see the mission type in `foundation`.

**Why this priority**: the page states "Required: no", which Charter did not say, and its only link is broken.

**Independent Test**: answer the page as Charter answers a mission type; compare every row with that answer, and the link with the address.

**Acceptance Scenarios**:

1. **Given** a mission type in force, **When** its page is opened, **Then** "From pack" is the only row of its header, and it links to `/packs/foundation/mission_type/software-dev`.
2. **Given** the same page, **When** it is shown, **Then** the words State, Reason, Required, Policy, Enforcement, Revision and Governance fingerprint name no row of the header, and no badge is there. (The body below shows its own members, as Charter names them.)
3. **Given** the same page, **When** it is shown, **Then** the line above the heading names the kind and the activation, and the mission type's steps are below.

### User Story 2 - Other kinds keep what Charter answered (Priority: P1)

A person opens a directive. Every row is there as before, and "Required" says "no" because Charter answered so. For an asset the page shows its policy, revision and fingerprint, and leaves out the rest.

**Why this priority**: hiding too much would hide an answer.

**Independent Test**: answer the page with a complete standing, with `required` false and true, and with an asset's answer.

**Acceptance Scenarios**:

1. **Given** a complete answer with `required` false, **When** the page is shown, **Then** all its rows are there and "Required" says "no"; with true it says "yes".
2. **Given** an asset's answer, **When** the page is shown, **Then** Policy, Revision and Governance fingerprint are there, and State, Reason and Required are not.

### Edge Cases

- A body without a title: the heading is the id from the page address.
- Charter refuses the read or cannot be reached: as today.
- The answer names another pack than the list did: the link uses the pack of the answer, as today.
- A complete answer without an enforcement: no such row, as today.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | The pack link works | As a person on the page of an artefact under an activation, I want the pack link to lead to that artefact in the pack Charter names, for every kind. | High | Done | [fix] | no |
| FR-002 | Unanswered is left out | As a person on that page, I want a row for a part of the standing only when Charter answered it. | High | Done | [fix] | no |
| FR-003 | Heading and context from the address | As a person on that page, I want the activation and, without a title, the id to be shown also when Charter's answer does not repeat them. | High | Done | [fix] | no |
| FR-004 | Answered is shown | As a person on that page, I want every part of the standing Charter did answer shown in Charter's words, and "no" when Charter said not required. | High | Done | [ratchet] | yes, paired with FR-002 |
| FR-005 | The stand-in answers as Charter does | As a developer, I want the fixtures and the types to describe the read of a mission type as Charter answers it, so that a page that relies on more fails its tests and, where the compiler can see it, does not compile. | Medium | Done | [fix] | no |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Red first | 100% of the tests of a defect fail on the unfixed code on the assertion they are about. Tests that pin what works are listed as guards, each proved by a break. | Quality | High | Done |
| NFR-002 | Existing suites pass | All 77 web UI tests and all 20 host tests pass unedited. | Reliability | High | Done |
| NFR-003 | Merges with the open changes | The branch merges with the six open pull request branches together with 0 conflicts of its own, and all tests pass on the merged tree. | Compatibility | High | Done |
| NFR-004 | Seen with a real Charter | The page is seen in Chromium against the released Charter for a mission type, a directive and an asset. | Quality | High | Done |
| NFR-005 | Accessible | axe finds 0 violations on the page of a mission type, in light and dark. | Accessibility | High | Done |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | New test file | Tests go into a new spec file whose name no open branch uses. | Compatibility | High | Done |
| C-002 | Never invent | The page makes up no value, and does not explain an absence Charter did not explain. | Product | High | Done |
| C-003 | Documentation follows | `docs/architecture.md` changes in the commit that changes the behaviour, at a place no open branch changes. | Documentation | High | Done |
| C-004 | Same cause only | Faults nearby with another cause are listed in research.md and not repaired. | Scope | High | Done |

## Success Criteria

### Measurable Outcomes

- **SC-001**: On the page of a mission type, 0 rows and 0 links hold something Charter did not answer. — [fix] · no-op passable: no
- **SC-002**: The pack link of 100% of the kinds with an effective read opens the artefact in its pack. — [fix] · no-op passable: no
- **SC-003**: On the page of a directive, 100% of the standing Charter answers is still shown. — [ratchet] · no-op passable: yes, paired with SC-001

## Assumptions

- The page says nothing of the mission type's state, though the list of the activation gives it. Fetching it from the list would be a new behaviour, and is left to the operator.
- Reason and Policy, which show a dash when absent, are left out like the rest: no kind but the mission type (both) and the asset (reason) lacks them.
