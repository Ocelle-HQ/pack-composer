# Mission Specification: Work with Charter 0.3.0

**Mission Branch**: `claude/mission-charter-0-3-0`
**Created**: 2026-12-31
**Status**: Ready
**Input**: Issue #97, "With Charter 0.3.0, most artefacts of an activation have no page and no link", and the orchestrator's brief, which replaces the discovery interview. The repair exists: it is the finished mission `charter-0-2-0-01MB3DDT`, whose record stands beside this one. [research/charter-0-3-0.md](research/charter-0-3-0.md) compares the contracts and shows both states of the pages with the running service.

## Intent Summary

- **Actor**: a person who inspects packs and activations in Pack Composer, with a released Charter behind it.
- **Outcome**: with Charter 0.3.0 every item that Charter lets them read has a link and a page, as with 0.2.0. README and the connection page name 0.3.0.
- **Rule that always holds**: Charter's answer says what can be read and how an item stands. Pack Composer predicts none of it from the version or the kind.

The words "item", "standing", "own read" and "completeness" mean what the record of `charter-0-2-0` says.

## User Scenarios & Testing

### User Story 1 - Open any item of an activation (Priority: P1)

A person opens an activation with Charter 0.3.0 behind Pack Composer, follows the name of a directive, and sees how it stands and its text.

**Why this priority**: on `main` 276 of the 306 items that can be opened are plain text, and their pages say "Not Found".

**Independent Test**: load the whole list of an activation on `general-purpose` of Open Packs `v0.8.0` with the released service, compare each name with the links of Charter's answer, and open one item of each kind.

**Acceptance Scenarios**:

1. **Given** Charter 0.3.0, **When** the list is shown, **Then** exactly the items whose answer links `meta` or `effective-artifact` are links.
2. **Given** Charter 0.3.0, **When** an item of any of these kinds is opened, **Then** its standing is shown as `/meta` answers it, its text below, under its own heading; a mission type has its state, its steps and its lifecycle.
3. **Given** Charter 0.2.0 or rc.10, **When** the same is done, **Then** every readable item is a link and opens with what that Charter answers. With rc.10 a mission type has no state, and a lifecycle only when Charter answers one.

### User Story 2 - Know which Charter it was tried with (Priority: P2)

A person reads README, starts the Charter it names, registers packs from the index and sees them.

**Independent Test**: follow README from an empty directory, with the jar from Charter's guide and a clone.

**Acceptance Scenarios**:

1. **Given** an empty directory, the jar README names and a clone, **When** README's steps are followed in order and packs of the index are registered on the Register page, **Then** they stand on the offering.
2. **Given** Charter 0.3.0, **When** the connection page is shown, **Then** the contract is "as this interface expects"; with another version it says which one the interface was written for.

### Edge Cases

- An item carries `title` only when a read asks for titles. Pack Composer does not ask, so no page changes.
- An offering is `partial` exactly when it names refused closures. The offering page, "New activation" and the page of an activation show those, so the word is not said again. The Register page uses the offering only to compare the packs of the index, and says so where one of them is refused.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | Read the standing | As a person, I want the page of an item to read `/meta`, and its own address only where Charter serves no `/meta`, so that every item can be opened. | High | Open | [build] | no |
| FR-002 | Link what can be read | As a person, I want a name to be a link when Charter links `meta` or `effective-artifact`, so that I find the page. | High | Open | [build] | no |
| FR-003 | Lay out the body | As a person, I want the text of an item under its heading also when the answer says whether it is complete, so that it reads as before. | High | Open | [build] | no |
| FR-004 | Name the version | As a person, I want the interface to name Charter 0.3.0 as the version it is for, so that I know what was tried. | High | Open | [build] | no |
| FR-005 | Show the lifecycle | As a person, I want a mission type's lifecycle under "Lifecycle", so that I can read it. | Medium | Open | [build] | no |
| FR-006 | README that works as written | As a person, I want README to name the Charter versions that were tried and its steps to end with registered packs, so that I can start. | High | Open | [evidenced-by-run] | n-a |
| FR-007 | True documentation and comments | As a contributor, I want the documentation and the stand-in to say what 0.3.0 answers, such as a mission type with a state, so that I am not misled. | Medium | Open | [build] | no |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Accessibility | `npm run test:a11y` has 0 failures. | Accessibility | High | Open |
| NFR-002 | Each commit alone | Web tests, host tests and build pass at each product commit. | Reliability | High | Open |
| NFR-003 | One test for a guarantee | The change adds at most 25 web tests (the finished repair for 0.2.0 added 34), and each new test for a fault fails without the repair. | Maintainability | Medium | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | No version switch | No code asks for a version or a kind to decide where a standing is read or what is a link. The list of kinds whose body is read under the activation (`EFFECTIVE_BODY_KINDS`) is older and stays. | Technical | High | Open |
| C-002 | Project files | `.kittify/`, `.claude/`, `AGENTS.md`, `.gitattributes` and `.gitignore` stay exactly as on `main`. | Technical | High | Open |
| C-003 | Relations | The graph's `completeness` and its links belong to the branch of the relations. | Scope | High | Open |

## Success Criteria

- **SC-001**: With Charter 0.3.0 all 306 readable items of the list are links, and every kind opens without a refusal. - [evidenced-by-run] | no-op passable: n-a
- **SC-002**: README's steps lead from an empty directory, the jar and a clone to registered packs. - [evidenced-by-run] | no-op passable: n-a

## Out of Scope / Non-Goals

- Titles in the list and the search by title, which 0.3.0 adds - a new feature, not a repair.
- `completeness` of the list of an activation, of its packs, of Tensions and Skipped, and of an item's references. Charter answers these only `complete` today. Should a later version answer one `partial`, these pages would not say so.
- Charter's MCP endpoint - not part of the contract this interface reads.

## Provenance

- Issue #97 - what is broken and when it is done.
- Issue #98 - the wish for less repetition in tests.
- `kitty-specs/charter-0-2-0-01MB3DDT` - the repair, its reviews and its proof.
