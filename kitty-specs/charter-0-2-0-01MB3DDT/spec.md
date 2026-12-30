# Mission Specification: Work with Charter 0.2.0

**Mission Branch**: `claude/mission-charter-0-2-0`
**Created**: 2026-12-30
**Status**: Ready
**Input**: The orchestrator's brief: make Pack Composer work with Charter 0.2.0, so that nothing that works with 0.2.0-rc.10 is lost. No issue is open for it. The brief replaces the discovery interview. [research/inventory.md](research/inventory.md) compares both contracts and both running services.

## Intent Summary

- **Actor**: a person who inspects packs and activations in Pack Composer, with a Charter 0.2.0 behind it.
- **Trigger**: they open an activation, an item of it, or an item of a pack.
- **Outcome**: they see what they saw with rc.10, and where Charter now says more about the same thing (a mission type's state), they see that.
- **Rule that always holds**: Charter's answer says what can be read, how an item stands, and whether an answer is whole. Pack Composer predicts none of it from the version or the kind.

## Terms

- **Item**: one artefact in the list of an activation.
- **Standing**: how Charter says an item stands under an activation: state, reason, pack, required, policy. Charter 0.2.0 answers it at the item's address with `/meta` and links it as `meta`.
- **Own read**: the read of an item under an activation without `/meta`. With rc.10 it answers the standing of every item. With 0.2.0 only six kinds have one: agent profile, mission type, asset, skill, glossary, routing catalog.
- **Completeness**: Charter's word for whether an answer that it puts together is whole: `complete` or `partial`.

## User Scenarios & Testing

### User Story 1 - Open any item of an activation (Priority: P1)

A person follows a directive in an activation. They see whether it is in force and why, from which pack, and its text.

**Why this priority**: with 0.2.0 the pages of six kinds, 276 of 451 items of an ordinary activation, say "Not Found".

**Independent Test**: answer as each of the two Charters does and open an item of each kind.

**Acceptance Scenarios**:

1. **Given** Charter 0.2.0, **When** an item of a kind with a standing is opened, **Then** its standing is shown as `/meta` answers it, and its text below.
2. **Given** Charter 0.2.0, **When** a mission type in an activation is opened, **Then** its state, reason, required and policy are shown, with its steps as they are in force under the activation.
3. **Given** Charter 0.2.0, which has no standing for an asset, **When** an asset is opened, **Then** what its own read answers is shown, as before.
4. **Given** Charter rc.10, which has no `/meta`, **When** an item is opened, **Then** what its own read answers is shown, as before.
5. **Given** an item that no pack holds, or an activation that is not stored, **When** it is opened, **Then** Charter's refusal that names it is shown: with 0.2.0 and a kind with a standing after one read, with rc.10 and for an asset after two.
6. **Given** a kind Charter has no read for, **When** its address is opened, **Then** Charter's `kind_not_found` is shown, with either version.
7. **Given** a token without `offering:read`, **When** a directive is opened, **Then** its standing is shown, and for the text Charter's refusal, which names the scope.

### User Story 2 - A name is a link when its item can be opened (Priority: P1)

A person looks through what is in force. The names of directives, tactics and the like are links again.

**Why this priority**: without the link nobody finds the page of story 1.

**Independent Test**: show a list with items that link `meta`, both, `effective-artifact` alone, `artifact` alone, or nothing.

**Acceptance Scenarios**:

1. **Given** an item that links `meta` or `effective-artifact`, **When** the list is shown, **Then** its name is a link to Pack Composer's page of it.
2. **Given** an item that links neither, **When** the list is shown, **Then** its name is plain text.

### User Story 3 - An item's text looks as it did (Priority: P1)

A person opens a mission type and sees its steps laid out. They open a directive and see it under its own heading.

**Why this priority**: with 0.2.0 every page of an item in its pack, and most under an activation, lose heading or layout.

**Independent Test**: show the same body with and without `completeness: complete`; the pages are alike.

**Acceptance Scenarios**:

1. **Given** an answer with `completeness: complete`, **When** the item is shown, **Then** heading, layout and content are those of the same answer without the member.
2. **Given** an answer whose completeness is another word, **When** the item is shown, **Then** the page says above the body, with Charter's word, that the answer is not complete, and everything Charter did answer is shown, its diagnostics among it.
3. **Given** an answer with a member nobody knows yet, wherever it stands, **When** the item is shown, **Then** the page's title and the body's heading and layout stay, and the new member is shown after the body.
4. **Given** an answer without the member that its kind names, **When** the item is shown, **Then** all of the answer is shown.

### User Story 4 - The interface names the version it is for (Priority: P2)

A person connects to Charter 0.2.0. The connection page says that it is the version this interface expects, and README tells how to start it.

**Independent Test**: answer the service description of 0.2.0 and of rc.10 and compare the word beside the version.

**Acceptance Scenarios**:

1. **Given** Charter 0.2.0, **When** the connection page is shown, **Then** the contract is "as this interface expects" and there is no row "Worktree".
2. **Given** Charter rc.10, **When** it is shown, **Then** the page says that this interface was written for 0.2.0, and its worktree is shown.

### Edge Cases

- Charter or the host does not answer `/meta`: the page says so, and no second read is made. Unavailable is not "not served".
- `/meta` is refused with 403, 500 or another status: Charter's refusal is shown; no second read.
- The first read says "not served" and the second goes unanswered: the page is unavailable.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | Read the standing | As a person, I want an item's page to show its standing as Charter 0.2.0 answers it at `/meta`, so that every item can be opened. | High | Open | [fix] | no |
| FR-002 | Fall back to the own read | As a person, I want the item's own read asked when, and only when, Charter answers that it serves no such standing (`404` without a code, or `kind_not_found`), so that assets and rc.10 keep working. | High | Open | [fix] | no |
| FR-003 | Show the refusal that says more | As a person, I want the own read's refusal when both reads are refused, unless that read is not served either (`404` without a code): then the first one. | Medium | Open | [fix] | no |
| FR-004 | Link what can be opened | As a person, I want a name to be a link when its item links `meta` or `effective-artifact`, and only then. | High | Open | [fix] | no |
| FR-005 | The kind names the body | As a person, I want an item laid out by its kind, whatever else the answer carries: the contract says that the kind names the one member that is the body. What else Charter answers is shown after it, except what the page's header shows already. | High | Open | [fix] | no |
| FR-006 | Say when an answer is not whole | As a person, I want to be told on an item's page when Charter calls its answer other than complete. | Medium | Open | [fix] | no |
| FR-007 | Name the version | As a person, I want the connection page and README to name Charter 0.2.0. | Medium | Open | [fix] | no |
| FR-008 | The stand-in answers as 0.2.0 | As a developer, I want the fixtures to follow the examples of the contract at v0.2.0, so that a page that ignores them fails its tests. | Medium | Open | [fix] | no |
| FR-009 | Show the lifecycle | As a person, I want the lifecycle a mission type references shown under its heading, read from the member the contract names (`workPackageLifecycle`), and "names no lifecycle" said only when Charter answers none, so that nothing of a mission type of the 0.2.0 packs is lost. | High | Open | [fix] | no |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Red first | 100% of the tests of a defect fail on the unfixed code on the assertion they are about. Guards are listed and each is proved by a break. | Quality | High | Open |
| NFR-002 | Suites pass | All 101 web UI tests and all 20 host tests pass. A test changes only where it states the old contract, and red-proof.md says why. | Reliability | High | Open |
| NFR-003 | Seen with both Charters | In Chromium against the released 0.2.0 and rc.10, one item of each kind opens, with 0 refusals for a kind that Charter serves. | Quality | High | Open |
| NFR-004 | Accessible | axe finds 0 new violations on every page that changes, in light and dark, and nothing is cut off at 320 px or with text at 200%. | Accessibility | High | Open |
| NFR-005 | Merges with the open changes | The branch is merged with every open branch; each conflict is named with its resolution, and every test that fails on the merged tree is explained. | Compatibility | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | No version switch, no list of kinds | The code asks Charter and follows its answer. It branches neither on the version nor on a new list of kinds. | Product | High | Open |
| C-002 | Reads only | No write changes, and the host changes in nothing. | Scope | High | Open |
| C-003 | No new features | What 0.2.0 makes possible beyond this is listed in the inventory and not built. | Scope | High | Open |
| C-004 | Other branches stay theirs | Code that is only on an open branch is not taken in; the graph view's need is written down with a tried patch. | Scope | High | Open |
| C-005 | Documentation follows | README and `docs/architecture.md` change in the commit that changes the behaviour. | Documentation | High | Open |

## Success Criteria

### Measurable Outcomes

- **SC-001**: With 0.2.0, 11 of the 11 kinds with a standing can be opened under an activation (5 today), and the asset as before. — [fix] · no-op passable: no
- **SC-002**: With 0.2.0, every name in an activation's list whose item Charter can show is a link, and none of the others. — [fix] · no-op passable: no
- **SC-003**: With 0.2.0, a mission type shows its steps laid out in its pack and under an activation (0 of 2 today). — [fix] · no-op passable: no
- **SC-004**: With rc.10, the pages of an item show everything they show today; where an answer holds more than the body (an agent profile, a skill), the body now has its own heading and the rest follows. — [ratchet] · no-op passable: yes, paired with SC-001

## Assumptions

- rc.10 keeps working beside 0.2.0, because the same rule serves both. Asked in the inventory, question 1; one more request per item page with rc.10 is the price.
- Without `offering:read` a person sees what they see today (question 2).
- A pack that Charter 0.2.0 leaves out of the offering because it cannot read it is shown on the offering page. The other pages that need it are repaired on open branches: claude/explorer-fixes (new activation), claude/refused-roots (packs of an activation), claude/18-registration-display (registration). Nothing of it is repeated here.
- What an own read does not say is shown as an empty or a "no" row today: a mission type with rc.10, an asset with both. It stays so here; the open branch claude/mission-type-page repairs both.
- FR-006 can be seen on one page only, an item in its pack. The contract says that answers under an activation are only ever complete today and may be partial in a later version. The views of an activation do not look at the member; that is a limit, told to the orchestrator.
- The page of a mission type asked for a lifecycle under a name that neither version's contract has. The fault is older than 0.2.0, but only the packs of 0.2.0 carry a lifecycle. It was added after the first package (FR-009), as a commit of its own that can be left out alone. What the page never showed of a step (`workPackageMoves`, `completesWhen`) is a new display and stays out.
- NFR-004 is not met by this branch alone in two places, both no worse than before: every page is 266 px too wide at 320 px because of the top bar, and a mission type with a lifecycle 333 px (890 before) with text at 200%. Merged with claude/enlarged-text, a mission type fits in both.
- Until the three branches named above are in, 0.2.0 is worse than rc.10 where a pack cannot be read: their pages leave it out without a word.
