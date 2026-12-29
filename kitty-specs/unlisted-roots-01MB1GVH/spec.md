# Mission Specification: Every stored root has a box

**Mission Branch**: `claude/mission-unlisted-roots`
**Created**: 2026-12-29
**Status**: Implemented
**Input**: three issues of open-kitty/pack-composer. #46: "Saving an activation's packs also sends packs the page does not show". #47: "Read again on an activation keeps an old list of packs to build on". #52: an unsaved choice of packs is lost when the activation cannot be read again; it was added while the package was being made. The orchestrator's brief replaces the discovery interview: it states the fault, the expected behaviour, the limits and the proof wanted.

## Intent Summary

- **Actor**: a person who changes the packs an activation builds on.
- **Trigger**: they open the Packs tab while the activation builds on a pack that Charter does not offer.
- **Outcome**: they see that pack among the boxes, ticked and marked as not in the offering, and decide whether it stays. "Read again" brings the packs on offer up to date too, and what they had ticked but not saved is still there.
- **Rule that always holds**: what a save sends is what the boxes show as ticked, no more and no less.

## Terms

- **Offering**: the packs Charter answers that can be built on. A pack Charter refuses is not among them; it stands in the refused closures with Charter's reason.
- **Stored root**: a pack the activation's stored document names under `packs`.
- **Unlisted root**: a stored root that is not in the offering the page last read.
- **Chooser**: the group of boxes headed "Build on".

## What Charter answers

Measured against the released `service-v0.1.0-rc.10`; [research.md](research.md) has the answers.

- While a stored root is lost or its closure is refused, Charter does not serve the activation at all (500 with a reason). The page then shows that refusal and no chooser.
- The chooser therefore meets an unlisted root when the activation was read before the pack went and the offering after. Charter then refuses every save from that page as stale (412). The page tells the person to read again.
- A document that names a lost pack is refused (422, `unknown_pack`, at the pack's pointer). The same document without it is stored.

So with this Charter no wrong document is stored. The fault is what the page shows: a wrong count, and a pack the person can neither see nor take out.

## User Scenarios & Testing

### User Story 1 - See and take out an unlisted root (Priority: P1)

A person opens the Packs tab. The activation builds on `gone` and `foundation`; Charter offers `foundation` and `python`. They see three boxes. `gone` is ticked and marked "not in the offering". They untick it and save; what is sent names `foundation` alone.

**Why this priority**: today `gone` has no box and no word, is counted and is sent. A write of something the person did not see is the costliest failure in the project charter.

**Independent Test**: give the chooser those roots and that offering, and compare boxes, count and what is sent.

**Acceptance Scenarios**:

1. **Given** the stored roots `gone`, `foundation` and an offering of `foundation`, `python`, **When** the tab is shown, **Then** each of the three has one box, `gone` and `foundation` are ticked, and only `gone` is marked as not in the offering.
2. **Given** the same, **When** `python` is ticked, **Then** the page says that 3 packs are chosen, and three boxes are ticked.
3. **Given** the same, **When** `gone` is unticked and the choice saved, **Then** what is sent names `foundation` alone.
4. **Given** the same, **When** `python` is ticked and saved, **Then** what is sent names `gone`, `foundation`, `python` in this order, and still holds all that the document said of `gone`.
5. **Given** `gone` was unticked, **When** it is ticked again, **Then** it is back at its place and there is nothing to save.
6. **Given** an offering without packs, **When** the tab is shown, **Then** the stored roots are there with their marks and can be taken out.
7. **Given** Charter refuses the save, **When** its answer is in, **Then** its words are shown and the choice is still there.

### User Story 2 - "Read again" reads the offering too (Priority: P1)

Someone registered another pack, or one went. The person presses "Read again" on the activation. The packs to build on are those Charter offers now. What they had ticked and not saved is still ticked.

**Why this priority**: today "Read again" refreshes all but this list, so the person chooses from packs that may be gone and misses those that came.

**Independent Test**: change the offering, press "Read again", compare the boxes; the same with a choice that is not saved.

**Acceptance Scenarios**:

1. **Given** an activation is shown, **When** "Read again" is pressed, or "Read it again" after a stale revision, **Then** the offering is read again too and the boxes follow it.
2. **Given** a write was made, **When** the page reads the activation again by itself, **Then** the offering is not read: the write did not change it.
3. **Given** `python` is ticked and not saved, **When** the page is read again and `python` is still on offer, **Then** it is still ticked.
4. **Given** the same, **When** `python` is no longer on offer, **Then** its box is still there, ticked and marked as not in the offering.
5. **Given** the same, **When** the stored roots have changed meanwhile, **Then** the boxes start again from the stored roots, and the page says so.
6. **Given** the same, **When** the offering cannot be read, **Then** the page says so, and once it can be read `python` is still ticked.

### User Story 3 - The choice outlasts a failed read (Priority: P2)

A person has ticked `python` and not saved. They press "Read again", and Charter refuses the activation or does not answer. The section stays and says so. Once the activation can be read, `python` is still ticked.

**Why this priority**: today the section goes without a word, and the choice with it. It needs a failed read to happen.

**Independent Test**: tick a pack, let the read of the activation fail, let it succeed again, and compare the boxes.

**Acceptance Scenarios**:

1. **Given** `python` is ticked and not saved, **When** Charter refuses to read the activation again, **Then** the section "The packs it builds on" shows Charter's words, and "Read again" at the top of the page tries again.
2. **Given** the same, **When** Charter does not answer, **Then** the section says so and offers "Try again".
3. **Given** one of these, **When** the activation can be read again with the same stored roots, **Then** `python` is still ticked.
4. **Given** one of these, **When** the person goes to another activation, **Then** its boxes start from what that one stores.

### Edge Cases

- The offering is read again and a stored root is gone from it: the box stays, now marked.
- A pack that is neither stored nor on offer any more is unticked: its box stays, so that it can be ticked again.
- The activation is being read again: the boxes cannot be changed until the answer is in, so that no tick is lost to it.
- A save succeeds: the stored roots are now what was chosen. The page does not say that the choice started again.
- The activation cannot be read again and, when it can, its stored roots are others: the boxes start again from them, and the page says so.
- Every box is unticked: what is sent names no pack, and Charter refuses it. Pack Composer does not judge it beforehand.
- An unlisted root has no version and no level to show; none is made up.
- "New activation" uses the same chooser and has no stored roots: nothing changes there.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | A box for every stored root | As a person changing the packs of an activation, I want a box for every pack it builds on, also for one Charter does not offer. | High | Done | [fix] | no |
| FR-002 | An unlisted root is marked | As a person, I want such a box to say that the pack is not in the offering, and nothing the page does not know. | High | Done | [fix] | no |
| FR-003 | It can be taken out | As a person, I want to untick such a pack and to save without it. | High | Done | [fix] | no |
| FR-004 | It stays unless taken out | As a person, I want such a pack to stay ticked, at its place, with all the document says of it, until I take it out. | High | Done | [ratchet] | yes, paired with FR-003 |
| FR-005 | The count is what is ticked | As a person, I want the number of chosen packs to be the number of ticked boxes. | High | Done | [fix] | no |
| FR-006 | Also when nothing is offered | As a person, I want to see and take out the stored roots when the offering has no packs. | High | Done | [fix] | no |
| FR-007 | "Read again" reads the offering | As a person, I want "Read again", also after a stale revision, to bring the packs on offer up to date. | High | Done | [fix] | no |
| FR-008 | An unsaved choice is not lost unseen | As a person, I want what I ticked and did not save to stay when the page is read again, also when its pack left the offering; and to be told when it starts again because the stored roots changed. | High | Done | [fix] | no |
| FR-009 | A failed read keeps the choice | As a person, I want the section to say that the activation cannot be read, and my unsaved choice to be there once it can. | Medium | Done | [fix] | no |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Red first | 100% of the tests for the [fix] rows fail on the unfixed code on the assertion they are about. Tests that pin what works are listed as guards, each proved by a break. | Quality | High | Done |
| NFR-002 | Existing suites pass | All 77 web UI tests and all 20 host tests of main pass unedited. Of the 10 the mission on refused packs adds, only expectations about the boxes change, as the plan names them. | Reliability | High | Done |
| NFR-003 | Merges with the open changes | The branch merges with the 11 open pull request branches and with the mission on refused packs, with 0 conflicts of its own that are not settled with that mission, and no test fails there that does not fail without it. | Compatibility | High | Done |
| NFR-004 | Seen with a real Charter | In Chromium against the released Charter, an unlisted root is shown and taken out, and the answers to a save that keeps it and one that drops it are readable. | Quality | High | Done |
| NFR-005 | Accessible | axe finds 0 new problems on the Packs tab with an unlisted root, in light and dark; the mark is part of the box's accessible name. | Accessibility | High | Done |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | Only what is known | The page says that the offering does not list the pack. It gives no reason; Charter's reason, if it refused the pack, stands in the refused closures. | Product | High | Done |
| C-002 | The chooser holds the repair | The rule is in the chooser. The page changes only where it asks for a new read, where it shows a failed one, and where the mission on refused packs hides the chooser. What the page does with `kinds` belongs to another mission. | Compatibility | High | Done |
| C-003 | Documentation follows | `docs/architecture.md` changes in the same commit, at a place no open branch changes. | Documentation | High | Done |
| C-004 | No new dependency | None is added. | Technical | High | Done |

## Success Criteria

### Measurable Outcomes

- **SC-001**: In 100% of the tested combinations of stored roots and offering, the ticked boxes are exactly what a save sends. — [fix] · no-op passable: no
- **SC-002**: 0 stored roots are without a box. — [fix] · no-op passable: no

## Assumptions

- Out of scope, reported: a write made while the page is still reading again is not followed by a new read. It has a mission of its own.
- Out of scope, reported as a bug of its own: an activation whose root is lost or refused cannot be repaired or deleted in Pack Composer, because Charter refuses the read that gives the entity tag. It has a mission of its own.
