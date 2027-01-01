# Work Packages: A change during a re-read is read again

**Inputs**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [quickstart.md](quickstart.md)

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | Tests of the mechanism and of two pages, seen failing on the unfixed code | WP01 | |
| T002 | Every request leads to a read, with its line in the documentation | WP01 | |
| T003 | Proof: red, green, breaks of the guards, whole suites and build | WP01 | |
| T004 | Tests of the sign, seen failing on the unfixed code | WP02 | |
| T005 | Say in every state that a section is read again, once for the page | WP02 | |
| T006 | Proof: red, green, breaks, whole suites and build | WP02 | |
| T007 | Tests of the presets, seen failing on the unfixed code | WP03 | |
| T008 | The same packs are the same choice, with its proof | WP03 | |
| T009 | Tests of the button, seen failing on the unfixed code | WP04 | |
| T010 | A refused section can be read again, with its proof | WP04 | |
| T011 | Tests of the presets without packs, seen failing on the unfixed code | WP05 | |
| T012 | The presets say why the packs could not be read, with its proof | WP05 | |

## Work Package WP01: A request to read is never dropped (Priority: P1)

**Prompt**: [tasks/WP01-request-to-read-never-dropped.md](tasks/WP01-request-to-read-never-dropped.md)
**Goal**: the page ends on an answer read after the latest request (FR-001 to FR-005).
**Independent test**: the new tests fail on the unfixed code for the reasons they name, and pass with the fix.
**Dependencies**: none

T001 Tests of the mechanism and of two pages, seen failing on the unfixed code (WP01)
T002 Every request leads to a read, with its line in the documentation (WP01)
T003 Proof: red, green, breaks of the guards, whole suites and build (WP01)

**Risks**: every Charter-backed section rests on this one function.

## Work Package WP02: Say that a section is read again (Priority: P1)

**Prompt**: [tasks/WP02-say-that-it-reads-again.md](tasks/WP02-say-that-it-reads-again.md)
**Goal**: a new read is seen in every state, said once, and does not take the focus (FR-006 to FR-008).
**Independent test**: the new tests of the frame and of the note fail on the unfixed code and pass with the fix.
**Dependencies**: WP01

T004 Tests of the sign, seen failing on the unfixed code (WP02)
T005 Say in every state that a section is read again, once for the page (WP02)
T006 Proof: red, green, breaks, whole suites and build (WP02)

**Risks**: the frame stands around every section.

## Work Package WP03: The presets stay while they are read again (Priority: P2)

**Prompt**: [tasks/WP03-presets-stay.md](tasks/WP03-presets-stay.md)
**Goal**: the presets stay, refreshing, and are read once (FR-009).
**Independent test**: the new spec file fails on the unfixed code and passes with the fix.
**Dependencies**: WP02

T007 Tests of the presets, seen failing on the unfixed code (WP03)
T008 The same packs are the same choice, with its proof (WP03)

**Risks**: open branches change `activation.state.ts` elsewhere.

## Work Package WP04: Ask again after a refusal (Priority: P2)

**Prompt**: [tasks/WP04-ask-again-after-a-refusal.md](tasks/WP04-ask-again-after-a-refusal.md)
**Goal**: a refused section offers to be read again, beside Charter's reason (FR-010, FR-011).
**Independent test**: the new tests fail on the unfixed code and pass with the fix.
**Dependencies**: WP03

T009 Tests of the button, seen failing on the unfixed code (WP04)
T010 A refused section can be read again, with its proof (WP04)

**Risks**: a dead button where a caller has no `(retry)`.

## Work Package WP05: The presets say why they are not there (Priority: P2)

**Prompt**: [tasks/WP05-presets-say-why.md](tasks/WP05-presets-say-why.md)
**Goal**: without the packs, the Presets tab says why, and its button reads the packs (FR-012).
**Independent test**: the new spec file fails on the unfixed code and passes with the fix.
**Dependencies**: WP04

T011 Tests of the presets without packs, seen failing on the unfixed code (WP05)
T012 The presets say why the packs could not be read, with its proof (WP05)

**Risks**: the packs read twice for one press.
