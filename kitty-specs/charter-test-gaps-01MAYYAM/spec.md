# Mission Specification: Charter test gaps

**Mission Branch**: `claude/mission-16-test-gaps`
**Created**: 2026-12-28
**Status**: Ready for planning
**Input**: Upstream issue open-kitty/pack-composer#16, "Test gaps in the Charter feature found by the landing review", and the orchestrator's brief for it. The brief replaces the discovery interview: it states the goal, the limits and the proof wanted.

## Intent Summary

- **Actor**: a maintainer who changes the Charter pages.
- **Trigger**: a change breaks paging, pack choice, the registration form, following a registration, creating or deleting an activation, or Markdown rendering.
- **Outcome**: a test fails and names the behaviour that broke.
- **Rule that always holds**: the product does not change. A test that finds a defect reports it; it is not bent to pass.

## User Scenarios & Testing

### User Story 1 - Charter behaviours are protected (Priority: P1)

A maintainer changes how the Charter feature pages lists, chooses packs, builds a registration request, follows a registration, or creates and deletes activations. If a promised behaviour breaks, the test run says which.

**Why this priority**: the landing review found these behaviours untested. A regression would reach people unnoticed, and some of them guard writes to Charter.

**Independent Test**: break each behaviour in turn; the test that covers it fails for that reason, and passes again when the behaviour is restored.

**Acceptance Scenarios**:

1. **Given** a list with a further page, **When** more is loaded, **Then** the new rows follow the old ones in order, and the last page offers no more.
2. **Given** a page still being read, **When** the filter changes and the old answer arrives after the new one, **Then** only the new filter's rows show.
3. **Given** a list with a further page, **When** Charter refuses that page, **Then** the refusal shows beside the rows already read, and asking again reads the same page.
4. **Given** an activation with stored packs, **When** packs are added, **Then** the stored packs come first in their stored order and the others follow in Charter's order.
5. **Given** a registration form with a required field empty, **When** the person looks to submit, **Then** neither preview nor registration is offered.
6. **Given** a registration being followed, **When** another is submitted, **Then** only the new one is followed and a late answer about the old one changes nothing.
7. **Given** a new activation with no id, **When** it is created, **Then** Charter chooses the id and the page opens under it.
8. **Given** an activation, **When** its deletion is confirmed and succeeds, **Then** the list of activations opens.

### User Story 2 - Markdown tests check behaviour, not styling names (Priority: P2)

A maintainer restyles headings or lists without breaking tests, while a change that loses structure, loses text or lets unsafe content through still fails.

**Why this priority**: the current spec fails on harmless restyling, and its safety checks pass even for a renderer that returns nothing.

**Independent Test**: change a styling name and the tests pass; remove the sanitiser, or drop the text, and they fail.

**Acceptance Scenarios**:

1. **Given** Markdown with headings, lists, quotes, code and tables, **When** it is rendered, **Then** each part has its own structure and its text is intact.
2. **Given** text carrying a script, an event handler or an unsafe link, **When** it is rendered, **Then** the unsafe part is gone and the text around it remains.

### Edge Cases

- A stale answer arriving before the new one hides a missing guard, so the late order is the one tested. This covers a stale first page, a stale later page and a stale refusal.
- A stored pack that the offering no longer lists is kept.
- An id of only spaces counts as no id.
- A refused or unanswered create or delete stays on the page.
- The old registration can be waiting for acceptance, waiting between status reads, or in the middle of one.

## Requirements

### Functional Requirements

Every row pins existing behaviour. A do-nothing change to the product keeps these tests green by design, so the control for each row is its recorded mutation (NFR-001).

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | Later pages append | As a maintainer, I want a test that a further page is asked for with Charter's cursor and its rows follow those shown, in order, until no page is left, so that paging cannot lose or repeat rows. | High | Open | [ratchet] | no — control: recorded mutation |
| FR-002 | Stale answers dropped | As a maintainer, I want tests that a first page, a later page and a refusal of a previous filter are dropped when they arrive after the new filter's rows, so that two choices never mix. | High | Open | [ratchet] | no — control: recorded mutation |
| FR-003 | Refused later page | As a maintainer, I want a test that a refused later page shows as such, keeps the rows shown, and can be asked for again, in the list itself and on the pages that show one, so that a refusal never loses the list. | High | Open | [ratchet] | no — control: recorded mutation |
| FR-004 | Pack order | As a maintainer, I want a test that chosen packs are given with stored packs first in stored order, then the others in Charter's order, on a fixture where stored, Charter's and click order all differ, so that saving never reorders a stored document. | High | Open | [ratchet] | no — control: recorded mutation |
| FR-005 | When a pack choice can be submitted | As a maintainer, I want tests that an unchanged choice, including one changed and changed back, cannot be submitted unless unchanged choices are allowed, and that where they are allowed (a create) an empty choice cannot, so that no idle write and no create over nothing is offered. | High | Open | [ratchet] | no — control: recorded mutation |
| FR-006 | Registration form completeness | As a maintainer, I want tests that each source offers submission when complete and none once any single required field is missing or blank, or the archive is of a type Charter does not take, so that Charter is never asked with an incomplete request. | High | Open | [ratchet] | no — control: recorded mutation |
| FR-007 | Optional fields left out | As a maintainer, I want tests that an empty commit or digest is absent from the request (no such member, not an undefined one) and a filled one is sent trimmed, so that Charter never receives a blank value. | High | Open | [ratchet] | no — control: recorded mutation |
| FR-008 | New registration replaces following | As a maintainer, I want tests on the feature state that a new registration is sent at once and the earlier one, under its own id, is no longer read or shown, whichever stage it was in and however late its answer, so that the page never reports the wrong registration. | High | Open | [ratchet] | no — control: recorded mutation |
| FR-009 | New activation | As a maintainer, I want tests that a blank id is sent as no id, that success opens the activation under the id Charter answered, and that after a refusal or no answer the write was sent, its outcome shows and the page stays, so that people land on what was created. | High | Open | [ratchet] | no — control: recorded mutation |
| FR-010 | Delete leaves for the list | As a maintainer, I want tests that nothing is sent before confirmation, that a successful delete opens the list of activations, and that after a refused or unanswered delete the write was sent, its outcome shows and the page stays, so that the page never claims a delete that did not happen. | High | Open | [ratchet] | no — control: recorded mutation |
| FR-011 | Markdown structure and text | As a maintainer, I want the Markdown tests to check structure and text instead of styling names, with one check that styling survives at all, so that restyling is free and lost content or lost styling is caught. | Medium | Open | [ratchet] | no — control: recorded mutation |
| FR-012 | Markdown safety | As a maintainer, I want tests of the rendering function itself that scripts, unsafe links, frames, forms, and handlers and inline styles on allowed elements are removed while the surrounding text and safe links remain, so that a renderer that drops everything or keeps everything fails. | High | Open | [ratchet] | no — control: safe text on the same fixture |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Every test can fail | 100% of new or rewritten tests, and each independent guard or clause a requirement names, have a recorded mutation of the product code that turned the test red on the assertion it is about, followed by a restore that is shown to leave the product unchanged. | Quality | High | Open |
| NFR-002 | No waiting | 0 tests wait on real time longer than a zero-delay turn of the event loop; polling is driven by simulated time. | Performance | High | Open |
| NFR-003 | Nothing lost | 100% of the assertions removed from the Markdown spec are mapped to a replacement or to a stated reason. | Quality | High | Open |
| NFR-004 | Existing suites pass | All 61 web UI tests outside the Markdown spec, and all 20 host tests, still pass unedited. | Reliability | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | Product unchanged | No file other than test files changes. | Scope | High | Open |
| C-002 | Room for the sibling mission | Registration and page tests sit in new files. They pin neither how the index is matched to held packs, nor how a refusal's retry time shows, nor when held revisions are read again. Tests that drive the registration state wait until what Charter holds is known, and never count its reads of the offering or of packs. | Scope | High | Open |
| C-003 | Shared fixture unchanged | Tests override the fixture adapter's answers; the adapter itself is not edited. | Technical | Medium | Open |
| C-004 | Defects are reported | A defect found on the way is reported with a proposed fix and is neither fixed nor pinned. | Governance | High | Open |

## Success Criteria

### Measurable Outcomes

- **SC-001**: Each of the behaviours the issue lists has at least one test that fails when the behaviour is broken. — [ratchet] · no-op passable: no
- **SC-002**: Changing a Markdown styling name breaks no test; removing sanitisation breaks at least one. — [ratchet] · no-op passable: no
- **SC-003**: The change to the product is zero lines. — [ratchet] · no-op passable: yes, paired with SC-001

## Assumptions

- "Charter mints an id" is proved from this side: the request names no id, and the page follows the id answered.
- The page offers no second registration while it follows one, so FR-008 is a guarantee of the feature state and is tested there.
- Without "allow unchanged", clearing every stored pack is a change and can be saved; the intention's own label ("no pack") shows this is meant.
- "Cancel" means the page stops following. Charter still finishes the earlier registration.
- Defects the grounding pass found (see `research.md`) are out of scope and go to the operator.
