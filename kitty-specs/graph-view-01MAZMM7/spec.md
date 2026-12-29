# Mission Specification: See how artefacts and packs relate

**Mission Branch**: `claude/mission-5-graph-view`
**Created**: 2026-12-29
**Status**: Draft, for the operator's choice of direction. Nothing is built.
**Input**: Issue #5 of open-kitty/pack-composer, "Graph visualization of pack contents". The issue describes an older version with its own server and database. Its need stands; its endpoints, files and `extends` do not. The orchestrator's brief replaces the discovery interview.

## Intent Summary

- **Actor**: a person who composes an activation in Pack Composer and wants to understand what they put in force.
- **Trigger**: they see an artefact in a list and ask "what brings this in, and what does it bring?", or they see a pack and ask "what does it build on, and what builds on it?"
- **Outcome**: they see the answer at once, in Charter's words, and can follow it from one artefact to the next and to the artefact's own page.
- **Rule that always holds**: every relation shown is one that Charter answered. None is worked out, added up or guessed. What Charter does not answer is said to be missing.

## Terms

| Word | Meaning here |
|---|---|
| Node | One entry of the graph Charter answers for an activation: an artefact in force, or a step of a mission type in force (Charter's kind `action`). |
| Relation | One edge of that graph: a source, a relation word (`requires`, `suggests`, `scope`, ...) and a target. |
| Chosen node | The node the person is looking at. |
| Neighbour | A node with a relation to or from the chosen node. |
| Pack dependency | An entry of a pack's `dependsOn` in the offering. |

## What was measured

On Charter `service-v0.1.0-rc.10` with the 19 packs of Open Packs v0.4.0 registered by archive upload. Details in [research.md](research.md).

| What | Nodes | Relations |
|---|---|---|
| Preset `minimal` of `general-purpose` | 21 | 32 |
| `general-purpose` and `java`, one profile selected with cascade | 175 | 455 |
| Every artefact of every pack selected | 762 | 1801 |
| The packs and their dependencies | 19 | 41 |

A whole activation is soon too large to read as one drawing. One artefact's neighbours are not: half of the nodes have at most 4, nine in ten at most 12, and the largest has 48.

## User Scenarios & Testing

### User Story 1 - Follow the relations of one artefact (Priority: P1)

A person looks at `java-jenny` in their activation and sees the directives, tactics and guides this profile requires and suggests. They choose one, and see what else points at it.

**Why this priority**: it answers the need of the issue at every size measured, and one request to Charter is enough for a whole activation.

**Independent Test**: open the view for a node of a recorded graph and compare what is shown with the edges of that graph that touch the node.

**Acceptance Scenarios**:

1. **Given** a chosen node, **When** the view is ready, **Then** it shows each relation that starts or ends at it, with its direction, Charter's relation word, and the neighbour's id and kind, and no other relation.
2. **Given** a chosen node, **When** a neighbour is chosen, **Then** the neighbour becomes the chosen node, the address names it, and the browser's Back returns to the one before.
3. **Given** more than 12 neighbours under one relation and direction, **When** the view is ready, **Then** the first 12 are shown with the full number and a control that shows the rest.
4. **Given** a relation `tension`, **When** either side is the chosen node, **Then** the condition and the reason are shown when Charter gives them, with the artefacts that reconcile the two.
5. **Given** a chosen node whose version replaced another pack's, **When** the view is ready, **Then** it says which pack's version is in force and which it replaced.

### User Story 2 - Start anywhere and get back (Priority: P1)

A person opens the relations from the activation or from an artefact's page, and opens an artefact's page from the relations.

**Why this priority**: a picture nobody can reach, or that is a dead end, helps nobody.

**Independent Test**: go from an artefact's page to its relations and back, by links alone.

**Acceptance Scenarios**:

1. **Given** the page of an artefact under an activation, **When** "Relations" is followed, **Then** the view opens with that artefact chosen.
2. **Given** the page of an activation, **When** "Relations" is followed, **Then** the view opens with a list of every node by kind, which can be narrowed by typing part of an id.
3. **Given** a chosen node that Charter links to an artefact, **When** "Open artefact" is followed, **Then** its page under the activation opens. For a step, the page of its mission type opens.
4. **Given** a chosen node that Charter links to nothing (an anti-pattern or a step enhancement), **When** the view is ready, **Then** no link is offered, and the view says that Charter offers no page for it.

### User Story 3 - See how packs build on each other (Priority: P2)

A person opens the offering as a picture and sees that `foundation` carries everything, and what `quality-assurance` needs.

**Why this priority**: it is the other half of the issue. The list already names what each pack depends on, but not what depends on it.

**Independent Test**: show the recorded offering and compare the picture with each pack's `dependsOn`.

**Acceptance Scenarios**:

1. **Given** an offering, **When** the picture is chosen, **Then** every pack stands to the right of all packs it depends on, and every dependency is a line.
2. **Given** a chosen pack, **When** the view is ready, **Then** its own dependencies stand out, and are named in text in both directions with their version ranges.
3. **Given** a dependency on a pack that is not in the offering, **When** the picture is shown, **Then** the pack is named as the offering names it and marked as not in the offering.

### User Story 4 - The same without seeing the picture (Priority: P1)

A person who uses a keyboard, a screen reader, high zoom or a narrow window gets everything the picture says.

**Why this priority**: accessibility is a rule of this project.

**Independent Test**: do stories 1 to 3 with the keyboard alone, and read the same facts from the accessibility tree.

**Acceptance Scenarios**:

1. **Given** any of the views, **When** it is read by a screen reader, **Then** direction, relation word, neighbour and kind are read as text, in a sensible order; lines are never the only place a fact is found.
2. **Given** a new chosen node, **When** it was chosen by keyboard, **Then** focus lands on the heading that names it.
3. **Given** colours that cannot be told apart, **When** the picture is read, **Then** nothing is lost: kind, relation and direction are also words, shape or place.

### Edge Cases

- The address names a node Charter does not list: the view says that it is not in force under this activation, and offers the list. It is not shown as empty or refused.
- A node with no relations in force: the view shows the node and says that Charter lists no relation for it. In the largest activation there are 12.
- Charter answers no nodes at all: empty.
- The activation is gone (`activation_not_found`): refused, with Charter's own words.
- Two nodes joined by two relations, such as `tension` and `requires`: both are shown.
- A relation from a node to itself: shown in both directions.
- Packs that depend on each other in a circle: every pack and line is still drawn, and Charter's refused closures are shown above, as on the offering today.
- An unknown kind or relation word: shown as Charter gives it, with the neutral shape.
- The activation changed since the graph was read: the page shows the revision it read; "Read again" reads anew and keeps the chosen node.
- An id with a dot: the address of the view loads and reloads.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | The relations of one node | As a person composing an activation, I want to see every relation Charter answers for a node, in both directions and with its word and the neighbour's kind, so that I understand what it brings and what brings it. | High | Open | [build] | no |
| FR-002 | Follow a relation | As that person, I want to choose a neighbour and go back, each with its own address, so that I can explore and share what I see. | High | Open | [build] | no |
| FR-003 | A list to start from | As that person, I want every node listed by kind and found by part of its id, so that I can start without knowing where to look. | High | Open | [build] | no |
| FR-004 | Ways in and out | As that person, I want to go from an activation or an artefact to its relations and back, following only links Charter gives. | High | Open | [build] | no |
| FR-005 | Tensions explained | As that person, I want a tension's condition, reason and reconciling artefacts where I meet it. | Medium | Open | [build] | no |
| FR-006 | Replaced versions named | As that person, I want to see that a version in force replaced another pack's. | Medium | Open | [build] | no |
| FR-007 | Packs and their dependencies | As a person choosing packs, I want a picture of which pack builds on which, with both directions named for the pack I choose. | Medium | Open | [build] | no |
| FR-008 | Five states | As any user, I want loading, ready, empty, refused and unavailable told apart, and a node that is not in force told apart from all of them. | High | Open | [build] | no |
| FR-009 | Everything in words | As a keyboard or screen reader user, I want every fact of the picture as text and every action by keyboard. | High | Open | [build] | no |
| FR-010 | Long groups stay readable | As any user, I want at most 12 neighbours of a group at first, the full number, and a way to show all. | Medium | Open | [build] | no |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Few requests | Opening the view asks Charter for the graph once. Choosing another node asks for the graph 0 more times, and for at most 2 reads about that node. The picture of the packs asks for nothing the offering page does not already ask. | Performance | High | Open |
| NFR-002 | Fast at full size | With the recorded graph of 762 nodes and 1801 relations, a newly chosen node is on screen within 200 ms, not counting requests. | Performance | Medium | Open |
| NFR-003 | Accessible | axe reports 0 violations on each new view and state, in light and dark. Text has a contrast of at least 4.5:1; lines and shapes that carry meaning have at least 3:1. | Accessibility | High | Open |
| NFR-004 | Narrow and zoomed | At 320 CSS pixels wide the relations need no sideways scrolling. The picture of the packs may scroll inside its own frame; the same facts are in the list. | Accessibility | High | Open |
| NFR-005 | No heavier start | The page a person loads first grows by at most 2 kB. The new view loads only when opened. | Performance | Medium | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | Charter's relations only | No relation is derived, joined over several steps, counted between packs or predicted. Order, place and grouping are display only. | Business | High | Open |
| C-002 | Read-only | The view sends no write. | Business | High | Open |
| C-003 | No store | Nothing Charter answers is kept beyond the page that shows it. | Technical | High | Open |
| C-004 | New dependency only by the operator | A graph library is used only if the operator chooses it. This specification can be met without one. | Business | High | Open |
| C-005 | The registration page is another mission's | Issue 8 designs how a pack is registered with the packs it needs. This mission does not touch that page. | Process | High | Open |
| C-006 | Fits the open work | The change builds on the product as it is once the open branches are merged. | Compatibility | High | Open |

## Success Criteria

### Measurable Outcomes

- **SC-001**: For every node of the four recorded graphs, the relations shown equal the edges that touch the node: none missing, none added. — [build] · no-op passable: no
- **SC-002**: From any artefact's page under an activation, what it requires and what requires it is reached in one step. — [build] · no-op passable: no
- **SC-003**: Every fact in the pictures is found in the accessibility tree, and every action is done by keyboard alone. — [build] · no-op passable: no
- **SC-004**: For each of the 19 packs, both directions of its dependencies are named and equal the 41 in the offering. — [build] · no-op passable: no

## What this deliberately does not do

- **No drawing of a whole activation at once.** From about 60 nodes the names no longer fit; see the design notes. The list by kind gives the overview instead.
- **No relations inside a pack that no activation holds.** Charter has no such read. Asking for each artefact would take 167 requests for `foundation` alone, and would still miss everything that mission steps point at. The artefact page keeps showing what one artefact refers to.
- **No count of relations between packs**, no "impact", no path between two artefacts: each would be worked out here and not by Charter.
- **No editing.** Selecting and excluding stay on the activation's page.
- **No titles beside the neighbours.** Charter's graph gives ids only. The chosen node's title is shown.

Later, if Charter offers it: titles and the holding pack on each node, and a graph read for one pack.

## Assumptions

- The pages of the open branches are merged first, among them the browser accessibility checks, which every new page joins.
- A person starts from something they saw. If the operator wants an overview first, the whole-activation direction in `design/` is the alternative.
- Charter's order is kept within each group.

## Where this meets issue 8

Both show pack dependencies. The offering names a dependency by `descriptorPackId`; the page turns it into the pack's id with the same offering. That one small translation is shared. This mission shows the packs Charter holds. Issue 8 shows, for packs about to be registered, what they need and what is missing.
