# Mission Specification: Register a pack together with the packs it builds on

**Mission Branch**: `claude/mission-8-parent-packs`
**Created**: 2026-12-29
**Status**: Draft, waiting for the operator's choice of direction
**Input**: Upstream issue #8, "Automatic parent pack resolution and download". Its need is kept: register a pack without finding and registering every pack it builds on by hand, and understand what is missing and why. Its technical text describes an earlier version and is not followed.

This specification describes the recommended direction. Three decisions belong to the operator and are marked where they apply. The pictures are in `design/`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Register a pack and what it builds on, after agreeing once (Priority: P1)

A person wants `event-driven`. Charter holds nothing yet. They press its button, see the six packs that would be registered, in order, with versions, archives and digests, agree once, and watch them go in one after the other.

**Why this priority**: This is the need of the issue. Today the person reads the "Depends on" column, works out the order and presses "Register" six times.

**Independent Test**: With nothing held, ask for a pack four levels up, agree, and compare what was sent, in which order and with which precondition, with what was shown.

**Acceptance Scenarios**:

1. **Given** the index lists packs that `event-driven` builds on and Charter holds none of them, **When** the person presses its button, **Then** nothing is sent; a list shows each pack once, in the index's order, `event-driven` last, with version, archive, digest and what the index says it needs.
2. **Given** that list, **When** the person agrees, **Then** Charter is asked for one pack at a time, the next only after Charter said the one before succeeded, and each answer appears beside its pack.
3. **Given** two packs in the list build on `foundation`, **When** the list is shown, **Then** `foundation` appears once.
4. **Given** Charter holds some of the packs, **When** the list is shown, **Then** those are shown as held, with the held version beside the range the index asks, and are not sent.
5. **Given** every pack it builds on is held, or it builds on none, **When** the person presses its button, **Then** it is registered as today, without a list.
6. **Given** the list, **When** the person closes it or asks to register only the one pack, **Then** nothing else is sent.

---

### User Story 2 - Know exactly how things stand when it stops halfway (Priority: P1)

The third of six is refused, or Charter stops answering, or somebody else registered one of the packs meanwhile. The person reads what was registered, what was refused and why, and what was never sent.

**Why this priority**: Registering changes Charter and is not undone. A wrong or missing account of a half-finished run is the costliest failure the project charter names.

**Independent Test**: End a run at each step in each way (refused at the request, refused after acceptance, unavailable, following lost, changed meanwhile, stopped by the person) and read the page.

**Acceptance Scenarios**:

1. **Given** a run, **When** Charter refuses a pack, **Then** nothing more is sent, Charter's refusal is shown as it came beside that pack, those before it read as registered, and those after it as not sent.
2. **Given** a run, **When** a request or the status of a registration goes unanswered for good, **Then** nothing more is sent and that pack reads "not known", never "refused" and never "registered".
3. **Given** a pack of the list was registered by somebody else after the list was agreed, **When** its turn comes, **Then** it is not replaced: Charter's precondition refusal is shown, the run stops, and what Charter holds is read again.
4. **Given** a run is going, **When** the person presses "Stop after this pack", **Then** the pack Charter has accepted is followed to its end and no other is sent.
5. **Given** a run is going, **When** the person leaves the page, **Then** nothing more is sent. The page said so before they left, and also that Charter finishes the pack it has accepted.
6. **Given** a run ended early, **When** the person wants to go on, **Then** they ask for the list again. It is made from what Charter holds now and needs a new agreement. Nothing is sent again by itself.
7. **Given** a run ended early, **When** the person reads the page, **Then** it says that the registered packs stay, that no activation has taken them up, and that they are not removed here.

---

### User Story 3 - Know what is missing for a pack of one's own (Priority: P2)

A person uploads `acme`, or names a git repository or directory. Charter refuses it because packs it builds on are not held, and names them only by descriptor id. The page says which of those the index lists, and offers them as a list to register first.

**Why this priority**: A 26-character id tells a person nothing. It comes second because it needs the list of story 1.

**Independent Test**: Refuse an upload for one pack the index lists and one it does not, and read what the page adds.

**Acceptance Scenarios**:

1. **Given** Charter refuses `acme` because packs are not held, **When** the refusal is shown, **Then** it stays unchanged, and below it each id it names is shown with the index's name and version, or as "not in Open Packs v0.4.0".
2. **Given** at least one of them is in the index, **When** the person asks for the list, **Then** it holds those packs and what they build on, and not `acme`.
3. **Given** that list was registered, **When** the person looks at the form, **Then** the file and fields are still there and `acme` is sent only when they press the button again.
4. **Given** an id that is in no index, **When** the person reads it, **Then** the page says that only the pack whose `pack.yaml` declares this id will do, that it is registered under "A pack of your own", and that `acme` comes after it.

---

### User Story 4 - Understand a pack that is held but does not fit (Priority: P2)

Charter holds a pack the wanted one builds on, but at another version, under another id, or with a closure Charter refuses. Or another pack sits under its id.

**Why this priority**: Without it a person meets the refusal in the middle of a run, and may think that registering again will help.

**Independent Test**: Show the list against each kind of held pack and compare the row with what Charter holds; then agree and read the refusal.

**Acceptance Scenarios**:

1. **Given** Charter holds `foundation` 4.0.0 and the index asks for `==5.1.0`, **When** the list is shown, **Then** both are side by side without a verdict, and the row says that a held pack is not replaced from here.
2. **Given** a pack is held under another id with the same descriptor id, **When** the list is shown, **Then** it counts as held and the row names that id.
3. **Given** Charter refuses the closure of a held pack, **When** the list is shown, **Then** the row says so in Charter's words.
4. **Given** another pack holds the id one of the packs would be registered under, **When** the list is shown, **Then** the row says so and the run cannot be started, because the page has nothing it may send for that row.

### Edge Cases

- **A pack in no index, wanted by a pack in the index**: the row shows its descriptor id and "not in this index". The run may still be started; Charter decides, and it stops there.
- **A family of packs that pin each other's exact version** (Open Packs' foundation family): a held one cannot be moved to a new version by registering, in either order. Charter refuses both. The list never offers it, and the guide says what the way out is.
- **The latest Open Packs is newer than Charter accepts**: the first pack is refused as invalid, the run stops at the first row and nothing was registered.
- **The https source is switched off, or the host is not allowed**: the run stops at the first pack with Charter's refusal; every row keeps its archive link and digest, in order, for uploading by hand.
- **Registration is switched off, or the token lacks the scope**: the same, at the first pack.
- **`parent_pack`**: the index does not carry it. A pack that names one that is not held is refused by Charter, and its id is treated as in story 3.
- **The index names a circle, or a pack before one it builds on**: each pack is listed once, in the index's order; the page does not reorder. Charter refuses.
- **What Charter holds is not known, is being read or could not be read**: no list can be agreed to.
- **A revision could not be read**: a pack that would be replaced at that revision cannot be sent; the row says why.
- **The wanted pack itself is held** (its new version builds on more packs): the missing ones are created, then it is replaced at the revision shown when the person agreed. The button says that it replaces.
- **What Charter holds changes between showing the list and agreeing**: the list is made again whenever it is read; the preconditions cover what the page has not read.
- **Charter restarts during a run**: it forgets the registration. The row reads "not known" and the run stops.
- **The run is on the other tab**: it stays on top of the page, above both.

## Requirements *(mandatory)*

[NEEDS CLARIFICATION: how much one click may do. Recommended: one agreed list (FR-001 to FR-010 describe it)] <!-- decision_id: 01MAZMSNGZGQPDT8R050EW6SX3 -->

[NEEDS CLARIFICATION: whether the page may follow the dependency names an index publishes, and docs/architecture.md says so. Recommended: yes, names and published order only (FR-002, C-002)] <!-- decision_id: 01MAZMSSTQYSNMGCZJ0S8BBXVF -->

[NEEDS CLARIFICATION: whether the page may recognise descriptor ids inside the sentence of Charter's refusal. Recommended: yes, beside the unchanged refusal (FR-012)] <!-- decision_id: 01MAZMSYCYQ2JND7PHS6RHKP28 -->

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | Show before sending | As an operator, I want to see every pack that would be registered before anything is sent, so that I agree to exactly that. | High | Open | [build] | no |
| FR-002 | List from the index | As an operator, I want the list to hold what the index names, followed from pack to pack until a held one, each once and in the index's order, so that I need not work it out. | High | Open | [build] | no |
| FR-003 | One at a time | As an operator, I want a pack sent only after Charter said the one before succeeded, so that no later pack is asked for in vain. | High | Open | [build] | no |
| FR-004 | Create only | As an operator, I want every pack of the list that is not held sent so that it can only be created, and the wanted pack, when held, only replaced at the revision I was shown, so that nothing is replaced unseen. | High | Open | [build] | no |
| FR-005 | Stop at the first that does not succeed | As an operator, I want nothing sent after a refusal, a lost answer or a changed pack, so that I decide what comes next. | High | Open | [build] | no |
| FR-006 | Say how each pack stands | As an operator, I want each pack to read held, waiting, asked, registered, refused, not known or not sent, with Charter's own state and refusal, so that a run that ended halfway is plain. | High | Open | [build] | no |
| FR-007 | Stop on request | As an operator, I want to stop after the pack in hand, so that I am not committed to the whole list. | Medium | Open | [build] | no |
| FR-008 | Nothing is undone, and it says so | As an operator, I want to be told before I agree and after an early end that registered packs stay, so that I am not misled. | High | Open | [build] | no |
| FR-009 | Go on from what is held now | As an operator, I want to ask for the list again after an early end, made from what Charter holds now, so that going on is a new decision. | High | Open | [build] | no |
| FR-010 | Only this pack | As an operator, I want to register the wanted pack alone in spite of the list, so that Charter, not the index, has the last word. | Medium | Open | [build] | no |
| FR-011 | Nothing missing, nothing new | As an operator, I want a pack that has all it builds on registered as today, so that the common case stays short. | High | Open | [ratchet] | yes; paired with FR-001 on the same fixture |
| FR-012 | Name what Charter misses | As an operator, I want the ids in Charter's "not held" refusal shown with the index's name, or as not in the index, so that I know what to look for. | Medium | Open | [build] | no |
| FR-013 | Own pack sent by hand | As an operator, I want my own pack sent again only when I press the button, with the form as I left it, so that nothing refused is sent again by itself. | High | Open | [build] | no |
| FR-014 | Held but different | As an operator, I want a held pack's version, id and closure refusal beside what the index asks, without a verdict, so that I can judge before I agree. | High | Open | [build] | no |
| FR-015 | Id taken by another pack | As an operator, I want a run refused by the page only when another pack holds an id it would create, or a revision it needs could not be read, so that I am not sent into a write the page may not make. | Medium | Open | [build] | no |
| FR-016 | Documentation | As an operator, I want the guide and the architecture page to say what the list does and where its line is, so that the rule is not lost. | High | Open | [build] | no |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Keyboard and focus | The whole flow works with the keyboard alone. Focus moves at most three times: to the list when it opens, to the run when it starts, and to its heading if the focused button goes. It never moves because a pack finished. | Accessibility | High | Open |
| NFR-002 | Announcements | Each change of pack is announced once, politely, in one sentence with the position ("3 of 6"); a refusal is announced once. | Accessibility | High | Open |
| NFR-003 | Not by colour alone | Every state is a word. 0 new axe violations on the page in both themes. | Accessibility | High | Open |
| NFR-004 | Bounded requests | A run of n packs sends at most n registrations, and one status read at a time. Showing the list sends nothing. | Reliability | High | Open |
| NFR-005 | No regressions | 100% of the existing web UI and host tests pass, none skipped or weakened; no budget warning. | Quality | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | Charter decides | The page gives no verdict on a version, a range or a closure, and shows Charter's words unchanged. | Architecture | High | Open |
| C-002 | Where the line is | From the index the page takes names, descriptor ids and the published order, and nothing else. It compares no version, sorts nothing and picks no version. | Architecture | High | Open |
| C-003 | Nothing kept | The run is not stored. After a reload the page shows what Charter holds. | Architecture | High | Open |
| C-004 | The host does not change | No new host operation, and the host still fetches no archive. | Architecture | High | Open |
| C-005 | No new dependency | No runtime dependency is added. | Technical | High | Open |
| C-006 | After the registration display | The build starts when the registration display work (issue #18) is merged, and uses its matching of held packs. | Scope | High | Open |

### What it deliberately does not do

- It removes nothing and takes nothing back.
- It does not upgrade held packs that others build on.
- It does not search other registries, and does not guess where a pack in no index comes from.
- It does not read the uploaded archive to learn what the pack needs; Charter's preview answers that.
- It draws no graph. The graph view (issue #5) shows what is held; this list shows what is not held yet. They share the wording and nothing else.

Left for later: a dry run of the whole list before agreeing, uploading several archives at once, and removing packs.

## Domain Language

- **Builds on**: what a pack's `depends_on` says. The page says "packs it builds on". It avoids "parent", because Charter has a separate field `parent_pack` with another meaning.
- **List**: the packs that would be registered and those already held, shown before anything is sent.
- **Run**: the registrations sent after the person agreed to the list.
- **Not known**: Charter did not answer, so the pack may or may not be registered.
- **Descriptor id**: the identity a pack declares (`pack_id`), as against the **pack id** it is registered under.

### Key Entities

- **List entry**: a pack of the index or an id not in it; what the index says it needs; what Charter holds of it; whether it would be created, replaced or left alone.
- **Run entry**: a list entry with what was asked and Charter's latest answer about it.

## Success Criteria *(mandatory)*

- **SC-001**: With nothing held, `event-driven` and the five packs it builds on are registered with two presses instead of six, and without the person choosing an order. - [build] · no-op passable: no
- **SC-002**: In every way a run can end early, the page's account of each pack equals what Charter holds, or says "not known". - [build] · no-op passable: no
- **SC-003**: In no test is a held pack replaced that the person was not shown as "replaces". - [ratchet] · no-op passable: yes, paired with SC-001 on the same fixture
- **SC-004**: For a refused pack of one's own, every missing pack that the index lists is shown by name. - [build] · no-op passable: no

## Assumptions

- The index lists each pack after the packs it builds on, as Open Packs publishes it. If it does not, Charter refuses and the run stops.
- A registration whose parents are held takes about a second (measured: six packs in 5.5 seconds). No progress estimate is needed.
- Charter's answers were recorded from `service-v0.1.0-rc.10`; see `research.md`.
