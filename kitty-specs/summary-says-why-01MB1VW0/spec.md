# Mission Specification: An activation says why its facts are missing

**Mission Branch**: `claude/mission-summary-says-why`
**Created**: 2026-12-29
**Status**: Draft
**Input**: "An activation's revision and counts vanish without a reason when they cannot be read", open-kitty/pack-composer#84. The orchestrator's brief replaces the discovery interview: it states the bug, its cause, the expected behaviour, the limits and the proof wanted.

## Intent Summary

- **Actor**: a person who looks at one activation.
- **Trigger**: they open it, or press "Read again", and Charter does not give what stands at its top.
- **Outcome**: in that place the page says what is missing, why, and offers to ask again.
- **Rule that always holds**: the facts are there, or the page says why they are not. The same reason does not stand at the top and in the Document section.

## Terms

- **Facts**: what stands above the sections of an activation: its revision, its governance fingerprint, and the counts by state. One read gives them all: the effective set without a filter.
- **Section**: one of the six tabs below: Effective, Packs, Presets, Tensions, Skipped, Document. The Document section shows the read of the activation itself.
- **Reason**: what the page shows of a failure: Charter's refusal, or who could not answer.

## User Scenarios & Testing

### User Story 1 - The facts could not be read (Priority: P1)

A person opens an activation. Charter answers everything but the facts. Under the name of the activation the page says that the revision, the governance fingerprint and the counts could not be read, then the reason, with a button. The person presses it. The facts come, and the focus is on them.

**Why this priority**: today there is nothing in that place. The person cannot tell that something is missing, and has nothing to press but "Read again" for the whole page.

**Independent Test**: let only that read fail, look at the top of the page, let it succeed, press the button.

**Acceptance Scenarios**:

1. **Given** the facts were refused, or nobody could answer, **When** the activation is opened, **Then** the top names what is missing, shows the reason and one button, and the sections show what they have.
2. **Given** the same, **When** the button is pressed, **Then** only the facts are read again, once; reason, button and focus stay until the answer is in.
3. **Given** the facts then come, **When** they are shown, **Then** the reason is gone and the focus is on the facts.

### User Story 2 - The facts were there before (Priority: P1)

A person has an activation open and presses "Read again". This time the facts cannot be read. Where they stood, the reason stands.

**Why this priority**: today they vanish.

**Independent Test**: open an activation, let that read fail, press "Read again".

**Acceptance Scenarios**:

1. **Given** facts on the page, **When** they are read again and that fails, **Then** the reason takes their place, as in every section.
2. **Given** facts on the page, **When** they are read again, **Then** until the answer is in they stay, and nothing on the page moves because of them.

### User Story 3 - Nothing of the activation can be read (Priority: P1)

Charter is down, or the token may not read activations. The section that is open says so. The top says that the facts could not be read and that the Document section says why. It does not repeat the reason.

**Why this priority**: the same big notice twice on one screen says no more than once, and pushes the sections down.

**Independent Test**: let every read of the activation fail alike, and count the reasons.

**Acceptance Scenarios**:

1. **Given** the facts and the activation could not be read for the same reason, **When** the page is shown, **Then** the top names what is missing and points to the Document section, without the reason and without a button of its own.
2. **Given** the reasons differ, **When** the page is shown, **Then** the top shows its own.
3. **Given** the answers come in any order, on opening or after "Read again", **When** the page is shown, **Then** no reason appears at the top only to go again.

### Edge Cases

- The facts are read for the first time, or for another activation: the top says that it is loading, in less space than the facts take.
- The first read of the list in the Effective section is the same request. When both fail, both say so: they are two parts, each with its own button, and the list is only seen in its section.
- The State filter has its choices from the counts. Without them it offers "every state" only, also when the list still asks for another state that was chosen before. That is so today, and `claude/filter-choices` (pull request 68) repairs it.
- The button at the top was pressed, and the new reason is the one the Document section gives: the button goes, and the focus is on the words that point there, not on the body.
- The facts failed, and the activation is not answered yet: the top still says that it loads, or shows the facts from before. Which reason stands where is known only when both are answered.
- Everything failed, and only the Document section is read again, with success: the reason now appears at the top, because nothing else says why the facts are missing. The sections move down.
- The reason is long, or the window narrow: "Read again" and "Delete" stay beside the name while there is room, and otherwise stand below, as today.
- The activation is deleted, or a write is made: nothing changes; a write names the revision of the activation, not of the facts.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | Say why | As a person, I want to read in the place of the facts what is missing and what Charter answered. | High | Open | [fix] | no |
| FR-002 | Ask again there | As a person, I want a button there that reads the facts again, and only them, without losing the reason or my focus. | High | Open | [fix] | no |
| FR-003 | Not vanish | As a person, I want facts that were there to give way to a reason, never to nothing. | High | Open | [fix] | no |
| FR-004 | Say it once | As a person, I want the top not to repeat the reason that the Document section gives, and to tell me where it stands. | High | Open | [fix] | no |
| FR-005 | Say that it loads | As a person, I want to see that the facts are being read the first time. | Medium | Open | [fix] | no |
| FR-006 | Nothing moves | As a person, I want the page not to move because the facts are read again. | High | Open | [ratchet] | yes, paired with FR-003 |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Red first | 100% of the tests for FR-001 to FR-005 fail on the unfixed code on the assertion they are about. Tests that pass there are guards, each proved by a break. | Quality | High | Open |
| NFR-002 | Existing suites pass | All 170 web UI tests and all 20 host tests of the base still pass unedited. | Reliability | High | Open |
| NFR-003 | No more requests | 0 more requests to Charter than before, unless the new button is pressed; then 1. | Performance | High | Open |
| NFR-004 | Works with the open changes | Merged with the open branches, no test fails that does not fail without this branch, and each conflict is resolved by keeping both sides. | Compatibility | High | Open |
| NFR-005 | Accessible | axe finds nothing new on the page of an activation in each of these states, in light and dark. | Accessibility | High | Open |
| NFR-006 | Same look when all is well | With the facts there, each element stands where it stood, to the pixel, at 1280 and 390 pixels width. | Usability | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | The frame that is there | The existing frame of the sections shows the reason; no new component. | Technical | High | Open |
| C-002 | Documentation follows | `docs/architecture.md` changes in the same commit. | Documentation | High | Open |
| C-003 | No new dependency | None is added. | Technical | High | Open |

## Success Criteria

### Measurable Outcomes

- **SC-001**: In 100% of the cases where the facts cannot be read, the top of the page says so in words. — [fix] · no-op passable: no
- **SC-002**: When nothing of an activation can be read, the reason does not stand at the top, in 100% of the orders in which the answers can come. While one of them is awaited, a reason stands at the top only if one stood there before. — [fix] · no-op passable: no

## Assumptions

- "The same reason" means the same in all that the page shows of it: title, status, code, detail and who could not answer.
- No screen reader was used.
