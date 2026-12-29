# Mission Specification: Charter's https allowlist for registering from the Open Packs index

**Mission Branch**: `claude/mission-17-https-allowlist`
**Created**: 2026-12-29
**Status**: Draft
**Input**: Upstream issue #17: record which hosts Charter's https allowlist needs to register a pack from the Open Packs index.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Start Charter so that the index works (Priority: P1)

A person runs Pack Composer on their own machine and wants to register a pack from the Open Packs index. The README tells them how to start Charter for that, in a command they can copy.

**Why this priority**: The README says that an allowlist is needed, but not what goes in it. With the obvious host alone, `github.com`, Charter refuses, and its message does not name the host that is missing.

**Independent Test**: Follow the README's command on an empty configuration root, open the Register page and register `foundation`, then `testing`.

**Acceptance Scenarios**:

1. **Given** a person who followed steps 1 to 3 and then restarted Charter and the host with the section's two commands, **When** the person registers `foundation` and then `testing` from the index, **Then** both succeed and are in the offering.
2. **Given** a person who has only `github.com` on the allowlist, **When** they read the section, **Then** they find which second host is needed and why.

### Edge Cases

- GitHub can change the host it redirects to. The README says so, so that a later `host_not_allowed` is understood.
- Without `OPEN_PACKS_RELEASE` the host lists the latest release, whose packs rc.10 may not read (run F). The README names the release it was tested with.
- A person who does not want to allow the hosts can still upload an archive; that sentence stays.

## Requirements *(mandatory)*

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | Name the hosts | As an operator, I want the README to name the two hosts that Charter must allow, so that registering from the index works the first time. | High | Open | [build] | no |
| FR-002 | A command to copy | As an operator, I want one start command with registration, the https source and both hosts, and to be told that it takes the place of the Charter from step 1 and uses the same token, so that I need not assemble it. | High | Open | [build] | no |
| FR-003 | Say why | As an operator, I want to know that the second host is GitHub's redirect and that GitHub can change it, so that I understand a later refusal. | High | Open | [build] | no |
| FR-004 | Say what was tested | As an operator, I want the Charter and Open Packs versions it was tested with, and a command that starts the host with that release, so that I do not combine versions that do not fit. | High | Open | [build] | no |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Proven | Following the README in order, with every Charter and host command taken from it, registers 2 of 2 packs (`foundation`, `testing`) through the Register page. | Quality | High | Open |
| NFR-002 | Merges cleanly | 0 conflicts with each of the five open pull request branches, and with all of them together. | Quality | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | One section | Only `README.md`, section "Running locally", changes. No code, no page text. | Scope | High | Open |
| C-002 | Public text | No machine paths, personal details, company names or tokens. | Privacy | High | Open |

## Success Criteria *(mandatory)*

| ID | Criterion | Delivery | No-op passable? |
|----|-----------|----------|-----------------|
| SC-001 | A person who copies the section's two commands registers both packs without a refusal. | [build] | no |

## Out of scope

Left for the operator to decide, not changed here:

- The README asks for Node 22.22 or later; the Angular CLI of the web UI needs 22.22.3 or later.
- The Register page speaks of "the archive's host", as if there were one.
- Charter does not name the host it refuses.
- At 1280 pixels the Register button is partly outside its table until that is scrolled.
- Charter's own guide does not name the hosts. A suggested text goes to the operator.

## Assumptions

The evidence is in [research/evidence.md](research/evidence.md).
