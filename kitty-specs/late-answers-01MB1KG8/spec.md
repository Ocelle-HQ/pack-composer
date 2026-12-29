# Mission Specification: The answer to a change stays with its activation

**Mission Branch**: `claude/mission-late-answers`
**Created**: 2026-12-29
**Status**: Ready
**Input**: "The answer to a change can appear on the page of another activation" (open-kitty/pack-composer#58), and the same fault in creating an activation, found on the way (open-kitty/pack-composer#59). The orchestrator took #59 and the confirmation (story 5) into this mission. The orchestrator's brief replaces the discovery interview: it states the fault, the limits and the questions to decide.

## Intent Summary

- **Actor**: a person who changes activations and moves between them.
- **Trigger**: they change or delete an activation and, before Charter has answered, go to another one or to another page.
- **Outcome**: the answer is told on the page of the activation it is about, and nowhere else.
- **Rule that always holds**: a page says of an activation only what Charter answered about that activation.

## Terms

- **Change**: any write the page of an activation offers, "Delete" included.
- **Late answer**: Charter's answer to a change that comes when the page no longer shows that activation.
- **The page goes on**: only the id in the address changes, for example through the browser's history. The same page, with what it remembers, then shows the other activation.
- **The page is left**: another page takes its place. What it remembers is gone. The links from one activation to another pass the list, so this is the usual way.

## User Scenarios & Testing

### User Story 1 - Not told on, nor led away from, another page (Priority: P1)

A person deletes "one" and goes to "two" while Charter has not answered.

**Why this priority**: today "two" says that "one" was refused, as if it were about "two". After a done delete the person is taken away from "two".

**Independent Test**: hold the answer back, change the address, answer, and look at the page and the address.

**Acceptance Scenarios**:

1. **Given** a change of "one" is not answered and the page shows "two", **When** Charter answers in any way, **Then** "two" says nothing of it and is not read again.
2. **Given** the same, **When** a delete of "one" is done, **Then** the person stays on "two".
3. **Given** the page was left for any other page, **When** a delete of "one" is done, **Then** the person stays where they are.
4. **Given** the person has asked for another page and it is still loading, **When** a delete of "one" is done, **Then** they arrive at the page they asked for.

### User Story 2 - Told when the person is there again (Priority: P1)

This holds while the page goes on; what is told after it was left is an edge case below.

**Why this priority**: a refusal or an answer that never came must not get lost without a word while the page remembers it.

**Independent Test**: as above, then go back to "one".

**Acceptance Scenarios**:

1. **Given** the answer came while the page showed "two", **When** the person goes back to "one", **Then** the page tells how the change ended, and shows "one" as Charter answers it now.
2. **Given** the person has read it there and goes on, **When** they come back once more, **Then** it is not told again.
3. **Given** the person is back on "one" before the answer, **When** it comes, **Then** the page does what it does without the detour: it tells the answer, reads "one" again if it may have changed (see the last edge case), and goes to the list after a done delete.

### User Story 3 - The other activation can be changed (Priority: P2)

This too holds while the page goes on.

**Why this priority**: today "two" says "Asking Charter…" and is locked, although nothing was asked about it.

**Independent Test**: hold the answer for "one" back and change "two".

**Acceptance Scenarios**:

1. **Given** a change of "one" is not answered, **When** the page shows "two", **Then** it does not say that Charter is asked, and "two" can be changed.
2. **Given** the same, **When** the person goes back to "one", **Then** the page says that Charter is asked, and no second change of "one" can be sent.
3. **Given** changes of both are not answered, **When** the answers come in either order, **Then** each is told only on the page of its own activation.

### User Story 4 - Creating an activation leads nobody away (Priority: P2)

**Why this priority**: today a person who asked for a new activation and went to another page is taken from there when Charter has created it.

**Independent Test**: hold the answer to the create back, go to another page, answer.

**Acceptance Scenarios**:

1. **Given** the person has left "New activation" or asked for another page that is still loading, **When** Charter answers that the activation is created, **Then** they stay at, or arrive at, the page they chose.
2. **Given** the person is still on "New activation", **When** Charter answers so, **Then** the page of the new activation opens, as today.
3. **Given** the page the person asked for never comes, **When** they are still on "New activation", **Then** the page of the new activation opens after all. Otherwise nothing would say that it exists, and they might create it twice. While the page waits, no second one can be created.

### User Story 5 - A confirmation is for the activation it was opened for (Priority: P3)

In Chromium the browser's history already closes the confirmation, so a person was not seen to reach this fault. This closes it for any other change of the address.

**Independent Test**: change the address by the program while the confirmation is open.

**Acceptance Scenarios**:

1. **Given** the confirmation to delete "one", **When** the page shows "two", **Then** the confirmation is closed and nothing is deleted.

### Edge Cases

- An activation Charter cannot read, deleted at the revision of Charter's list: the same rules hold.
- The person goes back to "one" after its delete was done: Charter answers that there is no such activation, and the page also says that the delete is done.
- The page is left and an activation is opened anew: the page starts without memory, so it does not say that Charter is asked, nor how the change ended, as before this mission. It shows what Charter answers now, and a next change names that revision, so nothing is overwritten unseen. (C-003)
- The person is back on "one" and the answer comes while "one" is still being read: Angular does not start the second read, so the page may show the revision of before the change until it is read again. `claude/mission-reread-after-change` repairs this for every read.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | Not told elsewhere | As a person, I want no page to tell an answer about another activation, nor to read itself again for it. | High | Met | [fix] | no |
| FR-002 | Not led away | As a person, I want to stay where I went when a delete is done late. | High | Met | [fix] | no |
| FR-003 | Told on return | As a person, I want to be told how the change ended when the page shows its activation again, once. | High | Met | [fix] | no |
| FR-004 | The other one is free | As a person, I want to change another activation while an answer is awaited, and only the activation asked about to be locked. | Medium | Met | [fix] | no |
| FR-005 | Back before the answer | As a person, I want everything as without the detour when I am back before the answer. | High | Met | [ratchet] | yes, paired with FR-001 |
| FR-006 | Create leads nobody away | As a person, I want to stay where I went when an activation is created late. | Medium | Met | [fix] | no |
| FR-007 | The confirmation's own activation | As a person, I want to delete only the activation that the confirmation was opened for. | Medium | Met | [fix] | no |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Red first | Every test of a fault fails on the unfixed code on the assertion it is about. The tests of what must stay as it was (FR-005 and story 4.2) are guards, each proved by a break. | Quality | High | Met |
| NFR-002 | Existing suites pass | All 114 web UI tests and all 20 host tests pass unedited. | Reliability | High | Met |
| NFR-003 | Merges with the open changes | The branch merges with the 12 open pull request branches with 0 conflicts of its own, and no test fails there that does not fail without it. | Compatibility | High | Met |
| NFR-004 | Seen in a browser | In Chromium, through the browser's history, the fault is seen on the unfixed page and not on the repaired one. | Quality | High | Met |
| NFR-005 | Accessible | No markup changes. axe, as far as an open branch brings it, finds nothing on the merged result that it does not find without this change. | Accessibility | High | Met |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | Nothing is sent by itself | No change is sent again, and no request is cancelled. | Product | High | Met |
| C-002 | No store | What is remembered lives with the page. `docs/architecture.md` knows no global store. | Product | High | Met |
| C-003 | Nothing outlives the page | What becomes of an answer after its page was left, also that of a refused create, stays as it is. The orchestrator decided so; it is open-kitty/pack-composer#61. | Scope | High | Met |
| C-004 | Documentation follows | `docs/architecture.md` changes in the commit that changes the behaviour. | Documentation | High | Met |

## Success Criteria

### Measurable Outcomes

- **SC-001**: 0 of 5 kinds of answer (done, stale, refused, failed, none) are told on the page of another activation (5 of 5 today). — [fix] · no-op passable: no
- **SC-002**: 0 people are taken away from a page they went to by a late done delete or create. — [fix] · no-op passable: no

## Assumptions

- Telling a done change on return is as useful as telling a failure, so every answer is kept alike.
- Two changes of different activations at the same time are safe: each names the revision of its own activation.
