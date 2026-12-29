# Mission Specification: The answer to a change stays with its activation

**Mission Branch**: `claude/mission-late-answers`
**Created**: 2026-12-29
**Status**: Ready
**Input**: "The answer to a change can appear on the page of another activation" (open-kitty/pack-composer#58). The orchestrator's brief replaces the discovery interview: it states the fault, the limits and the questions to decide.

## Intent Summary

- **Actor**: a person who changes activations and moves between them.
- **Trigger**: they change or delete an activation and, before Charter has answered, go to another one or to another page.
- **Outcome**: the answer is told on the page of the activation it is about, and nowhere else.
- **Rule that always holds**: a page says of an activation only what Charter answered about that activation.

## Terms

- **Change**: any write the page of an activation offers, "Delete" included.
- **Late answer**: Charter's answer to a change that comes when the page no longer shows that activation.
- **The page goes on**: only the id in the address changes, for example through the browser's history. The same page, with what it remembers, then shows the other activation.
- **The page is left**: another page takes its place. What it remembers is gone.

## User Scenarios & Testing

### User Story 1 - Not told on, nor led away from, another page (Priority: P1)

A person deletes "one" and goes to "two" while Charter has not answered.

**Why this priority**: today "two" says that "one" was refused, as if it were about "two". After a done delete the person is taken away from "two".

**Independent Test**: hold the answer back, change the address, answer, and look at the page and the address.

**Acceptance Scenarios**:

1. **Given** a change of "one" is not answered and the page shows "two", **When** Charter answers in any way, **Then** "two" says nothing of it and is not read again.
2. **Given** the same, **When** a delete of "one" is done, **Then** the person stays on "two".
3. **Given** the page was left for any other page, **When** a delete of "one" is done, **Then** the person stays where they are.

### User Story 2 - Told when the person is there again (Priority: P1)

**Why this priority**: a refusal or an answer that never came must not get lost without a word.

**Independent Test**: as above, then go back to "one".

**Acceptance Scenarios**:

1. **Given** the answer came while the page showed "two", **When** the person goes back to "one", **Then** the page tells how the change ended, and shows "one" as Charter answers it now.
2. **Given** the person has read it there and goes on, **When** they come back once more, **Then** it is not told again.
3. **Given** the person is back on "one" before the answer, **When** it comes, **Then** the page does what it does without the detour: it tells the answer, reads "one" again if it may have changed, and goes to the list after a done delete.

### User Story 3 - The other activation can be changed (Priority: P2)

**Why this priority**: today "two" says "Asking Charter…" and is locked, although nothing was asked about it.

**Independent Test**: hold the answer for "one" back and change "two".

**Acceptance Scenarios**:

1. **Given** a change of "one" is not answered, **When** the page shows "two", **Then** it does not say that Charter is asked, and "two" can be changed.
2. **Given** the same, **When** the person goes back to "one", **Then** the page says that Charter is asked, and no second change of "one" can be sent.
3. **Given** changes of both are not answered, **When** the answers come in either order, **Then** each is told only on the page of its own activation.

### Edge Cases

- An activation Charter cannot read, deleted at the revision of Charter's list: the same rules hold.
- The person goes back to "one" after its delete was done: Charter answers that there is no such activation, and the page also says that the delete is done.
- The page is left and an activation is opened anew: the page starts without memory, so how the change ended is not told. It shows what Charter answers now, and a next change names that revision.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | Not told elsewhere | As a person, I want no page to tell an answer about another activation, nor to read itself again for it. | High | Open | [fix] | no |
| FR-002 | Not led away | As a person, I want to stay where I went when a delete is done late. | High | Open | [fix] | no |
| FR-003 | Told on return | As a person, I want to be told how the change ended when the page shows its activation again, once. | High | Open | [fix] | no |
| FR-004 | The other one is free | As a person, I want to change another activation while an answer is awaited, and only the activation asked about to be locked. | Medium | Open | [fix] | no |
| FR-005 | Back before the answer | As a person, I want everything as without the detour when I am back before the answer. | High | Open | [ratchet] | yes, paired with FR-001 |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Red first | 100% of the tests of FR-001 to FR-004 fail on the unfixed code on the assertion they are about. Those of FR-005 are guards, each proved by a break. | Quality | High | Open |
| NFR-002 | Existing suites pass | All 111 web UI tests and all 20 host tests pass unedited. | Reliability | High | Open |
| NFR-003 | Merges with the open changes | The branch merges with the 12 open pull request branches with 0 conflicts of its own, and no test fails there that does not fail without it. | Compatibility | High | Open |
| NFR-004 | Seen in a browser | In Chromium, through the browser's history, the fault is seen on the unfixed page and not on the repaired one. | Quality | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | Nothing is sent by itself | No change is sent again, and no request is cancelled. | Product | High | Open |
| C-002 | No store | What is remembered lives with the page. `docs/architecture.md` knows no global store. | Product | High | Open |
| C-003 | Only this page | The same fault in creating an activation is reported, not repaired here. | Scope | High | Open |
| C-004 | Documentation follows | `docs/architecture.md` changes in the commit that changes the behaviour. | Documentation | High | Open |

## Success Criteria

### Measurable Outcomes

- **SC-001**: 0 of 5 kinds of answer (done, stale, refused, failed, none) are told on the page of another activation (5 of 5 today). — [fix] · no-op passable: no
- **SC-002**: 0 people are taken away from a page they went to by a late done delete. — [fix] · no-op passable: no

## Assumptions

- Telling a done change on return is as useful as telling a failure, so every answer is kept alike.
- Two changes of different activations at the same time are safe: each names the revision of its own activation.
