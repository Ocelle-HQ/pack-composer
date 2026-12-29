# Implementation Plan: See how artefacts and packs relate

**Branch**: `claude/mission-5-graph-view` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/graph-view-01MAZMM7/spec.md`

This plan describes the recommended direction: A (one artefact and what it relates to) and C (the packs and their dependencies). It holds once the operator has chosen it. What another choice changes is under "If the operator chooses otherwise".

## Summary

A new page, `/activations/{id}/relations`, reads Charter's graph of an activation once and shows one node with everything that points at it and everything it points at, grouped by Charter's relation word. Choosing a neighbour changes only the address. The neighbours are lists of links; the lines between them are decoration, drawn as SVG by a small function of our own. The offering page gets a second way to show the same answer: packs in columns, joined by lines, both directions named for the chosen pack. No new dependency, no new store, no change to the host.

## Technical Context

**Language/Version**: TypeScript as pinned in `web-ui/package.json`; Angular 22.1, standalone components, signals
**Primary Dependencies**: those the product has: Angular router, spartan/helm, Tailwind 4, `@ng-icons/lucide`, `@open-kitty/design`. **None is added.**
**Storage**: N/A. Charter's answers live as long as the page that shows them
**Testing**: `ng test` (unit and component tests with the fixture port), `node --test` for the host, Playwright with axe (`npm run test:a11y`), a run against a real Charter before landing
**Target Platform**: the browsers the product supports, served by the loopback host
**Project Type**: web application: `web-ui/` and `host/`
**Performance Goals**: relations of a new node drawn within 200 ms at 762 nodes and 1801 relations (NFR-002)
**Constraints**: the graph is read once per visit; at most 2 reads per chosen node (NFR-001); first load grows by at most 2 kB (NFR-005); usable at 320 CSS pixels (NFR-004)
**Scale/Scope**: one new page, one new view of an existing page, one new port method

## Charter Check

*GATE: checked before research and again after the design.*

| Rule | How the plan meets it |
|---|---|
| PC-001 Charter decides | Every relation is an edge Charter answered, every pack line an entry of `dependsOn`. "What points at it" is the same edges read from the other end. Nothing is joined over two steps or counted between packs. |
| PC-002 Words are Charter's | Kinds, relation words, `when`, `reason` and ids are printed as given. An unknown word gets the neutral icon. |
| PC-003 Unavailable is never empty | The page uses `charterResource` and `CharterViewFrame`. "Not listed in the graph" is a sixth message inside *ready*. |
| PC-004 Never write unseen | No write. |
| PC-005 The host only carries | Unchanged: it already forwards any read. |
| PC-006 Keep the layers | See the structure below. Organisms take inputs, inject nothing, and import only types from `data-access/` and `state/`. |
| PC-007 Accessible for everyone | Links, lists and headings carry every fact; the SVG is `aria-hidden`. New pages and states join the axe run. No rule is switched off. |
| PC-008 Pack content is untrusted | Ids, `when` and `reason` are text by interpolation, never HTML and never part of an SVG string. |
| PC-009 Prove the test | Each behaviour's test is shown red first. |
| PC-010 Documentation moves with behaviour | `docs/architecture.md` says today that dependencies are "labelled by the names the same offering gives them, nothing more". The commit that adds the packs picture changes that sentence. The commit that adds the page changes the page's other mentions. |
| PC-011 Public repository | Fixtures hold Open Packs names only. |
| PC-014 The operator decides | The choices are listed in the hand-over; no library is added. |
| PC-015 Small, boring and clear | Two layout functions of our own, no library. |

No violation to justify.

## Design

### Addresses

| Address | Shows |
|---|---|
| `/activations/{id}/relations` | every node by kind, with a filter by id |
| `/activations/{id}/relations?node={urn}` | one node |
| `/activations/{id}/relations?artifact={kind}/{artifactId}` | the same node, named the way the artefact's page knows it |
| `/packs?view=picture`, `&pack={packId}` | the packs, and the chosen one |

The artefact's page does not know the URN: `glossary` there is `glossary_context` in the graph. So it passes its own kind and id, and the relations page finds the node whose `effective-artifact` link ends in exactly `/artifacts/{kind}/{artifactId}`. "Exactly" matters: the link of a step starts with that of its mission type. Links are compared after decoding each part.

If both are given, `node` counts. The filter's text is not kept in the address. The route has three parts and the artefact page four, so neither can hide the other, and no activation id leads to it. The address ends in `relations`, which has no dot, so the host gives the page also for an activation id with a dot; one host test holds that.

### Reading

- `CharterPort.effectiveGraph(activationId)` → `GET /activations/{id}/graph`. One method, in the port, the HTTP adapter and the fixture port.
- `RelationsState` holds the graph as a `charterResource` keyed by the activation id alone, so choosing a node does not read it again.
- For a chosen node with an artefact page, the existing `EffectiveArtifactState` reads the artefact and its body (2 requests) for title, state, reason and pack. Steps, anti-patterns and step enhancements cause no request. If these reads fail, the relations stay, and the card says in the frame's own words what could not be read.
- If the artefact's answer carries another `revision` or `governanceFingerprint` than the graph, the page says so and offers "Read again". It decides nothing from it.
- "Read again" keeps the old answer on screen while reading, as everywhere.

### Showing one node

- `relationsOf(graph, urn)` is a pure function: groups by direction and relation in the order Charter first names them, neighbours in Charter's order, tensions apart, replaced versions from `layerOverrides`. A relation from a node to itself is in both directions.
- Reading order is: heading, the chosen node, tensions, what points at it, what it points at. On a wide window the grid places the middle card between the two lists; the order in the document stays.
- Each side is a section with a heading and its number; each group has its relation word as heading and a list of links. A link's name is the id and the kind.
- Above 15 neighbours a group shows 12 and a button "Show all 48", which says to a screen reader which group it opens. The focus goes to the first row that was hidden, because the button goes away.
- Kind is shown by an icon **and** the word. `suggests` is drawn dashed, and the word stands at the group.
- Lines are measured from the laid-out boxes after rendering and again on resize, and only on wide windows. Without them nothing is lost.
- When a node is chosen, or Back is used, focus goes to the page's heading, "Relations of …", and the page scrolls to the top only if the heading is out of view. On first load focus is left alone.
- The document's title names the node, so that the browser's history can be read.

### Showing the packs

- `packColumns(packs)` is a pure function: a pack's column is one more than the highest column of the packs it depends on. If the answer ever held a circle or an unknown dependency, such a line is left out of the placing, and the dependency is named in words as the list does. The function always ends.
- Boxes are links in document order by column. Lines run through the gaps between boxes, so that no line passes behind another pack.
- The chosen pack's lines are strong, all others are toned down, and "Depends on" and "Needed by" are lists below, with ranges. A box also says "it needs this" or "needs it".
- "List" and "Picture" are links with the current one marked; the list stays the default and is unchanged.
- The translation from `descriptorPackId` to `packId` moves out of `offering-table.ts` into one small function both use. This is the only place shared with the mission of issue 8.

### The states

| State | Relations page | Packs picture |
|---|---|---|
| Loading | the frame | the frame |
| Ready | list, or one node, or "Charter's graph of this activation does not list …" | the picture |
| Empty | "Charter lists nothing in force under this activation." | as the offering says today |
| Refused | Charter's words, for example `activation_not_found` | as today; refused closures stand above the picture |
| Unavailable | who could not answer, and "Try again" | as today |

## Project Structure

### Documentation (this mission)

```
kitty-specs/graph-view-01MAZMM7/
├── spec.md
├── plan.md
├── research.md      # measurements, Charter's answers, libraries compared
├── data-model.md    # the shape of the graph and what the page makes of it
├── quickstart.md    # how to check the finished work
└── design/          # pictures of the directions
```

There is no `contracts/` folder: the contract is Charter's, and this mission changes nothing in it.

### Source Code (repository root)

```
web-ui/src/app/features/charter/
├── charter.routes.ts                       # + activations/:activationId/relations, loaded on demand
├── data-access/
│   ├── charter.models.ts                   # + EffectiveGraph, GraphNode, GraphEdge, LayerOverride
│   ├── charter-port.ts                     # + effectiveGraph()
│   └── charter-http.adapter.ts             # + effectiveGraph()
├── state/
│   ├── relations.state.ts                  # new: the graph, the chosen node, relationsOf()
│   └── offering.state.ts                   # unchanged
├── organisms/
│   ├── kind-icon.ts                        # new
│   ├── node-list.ts                        # new: every node by kind, with the filter
│   ├── node-relations.ts                   # new: one node, its groups, tensions and lines
│   ├── pack-names.ts                       # new: descriptorPackId to packId
│   ├── pack-picture.ts                     # new: packColumns() and the picture
│   └── offering-table.ts                   # uses pack-names.ts
├── pages/
│   ├── relations.page.ts                   # new
│   ├── activation.page.ts                  # + link "Relations"
│   ├── effective-artifact.page.ts          # + link "Relations"
│   └── offering.page.ts                    # + List / Picture
└── testing/fixture-charter-port.ts         # + a graph
web-ui/e2e/accessibility.spec.ts            # + the new page and states
host/test/                                  # + one test: dotted activation id with /relations
docs/architecture.md, README.md
```

**Structure Decision**: the existing layers, no new folder. The two layout functions stay beside the organism that draws with them. `relationsOf()` belongs to the state because it reads Charter's answer; the organism receives its result.

## Tests

| What | Where | Proves |
|---|---|---|
| `relationsOf()` over every node of the recorded graphs of 21, 175 and 762 nodes against a plain filter of the edges | unit | FR-001, SC-001 |
| Hand-made answers: two replaced versions, `tension` with and without reconciling artefact, two relations on one pair, a relation to itself, unknown kind and word, no nodes | unit and component | FR-005, FR-006, SC-005 |
| Matching a node by the artefact's address: glossary, a step beside its mission type, an id with `%2F`, a dot and a colon | unit | FR-004, SC-002 |
| Reads counted on the fixture port: 1 graph; 8 choices add 0 graphs and at most 16 reads | component | NFR-001 |
| Focus after choosing, after Back, after "Show all"; none on first load | component and browser | FR-002, FR-009 |
| `packColumns()` on the recorded offering: 41 dependencies, every pack right of all it needs; a circle and an unknown dependency end | unit | FR-007, SC-004 |
| axe, light and dark: start list, one node, tension, long group opened, not listed, refused, picture, picture with a chosen pack | browser | NFR-003 |
| Lines at least 3:1 against the page, computed from the theme in both modes | browser | NFR-003 |
| No sideways scrolling of the content at 320 pixels with the longest id | browser | NFR-004 |
| 200 ms for a choice at 762 nodes: measured in the browser and reported; the test fails only above 1 s, so that a slow runner does not make it flaky | browser | NFR-002 |
| Stories 1 to 3 by keyboard alone, once by hand; once with a screen reader | by hand, noted in the landing pass | SC-003 |
| Size of the first load before and after | build output | NFR-005 |

The recorded graphs are Charter's answers for Open Packs, which is MIT. The one of 762 nodes is 305 kB; it is stored without whitespace and links are kept, because the way to a page depends on them.

## If the operator chooses otherwise

| Choice | Changes |
|---|---|
| A without C | IC-04 falls away, and FR-007, US3 and SC-004 with it. The sentence in `docs/architecture.md` stays. |
| "Needed by" as a column, no picture | IC-04 shrinks to one column in `offering-table.ts` and its test. |
| Titles beside every neighbour | One more state: the activation's artefact list with bodies, read page by page after the graph, shown as it arrives. NFR-001 changes (4 more requests at 175 nodes, 15 at 762). About 80 lines. |
| B, the whole map | A new specification round: a layout library (`@dagrejs/dagre` or d3-force) is a runtime dependency; zoom, movement by keyboard and a text version are most of the work. |

## Implementation Concern Map

### IC-01 — Reading the graph

- **Purpose**: Charter's graph reaches the page unchanged, typed from the contract, with a fixture for tests.
- **Relevant requirements**: FR-001, FR-008, NFR-001
- **Affected surfaces**: `data-access/`, `state/relations.state.ts`, `testing/`, `host/test/`
- **Sequencing/depends-on**: none
- **Risks**: the fixture port is also touched by open branches; start after they are merged.

### IC-02 — One node and its relations

- **Purpose**: the page of one node, its lists, tensions, replaced versions and lines, in words first.
- **Relevant requirements**: FR-001, FR-002, FR-005, FR-006, FR-008, FR-009, FR-010, NFR-002 to NFR-005
- **Affected surfaces**: `organisms/node-relations.ts`, `organisms/kind-icon.ts`, `pages/relations.page.ts`, `charter.routes.ts`, `e2e/`, `docs/architecture.md`
- **Sequencing/depends-on**: IC-01
- **Risks**: focus on Back; measuring lines before fonts are ready.

### IC-03 — Ways in and out

- **Purpose**: the list to start from, and the links between activation, artefact and relations.
- **Relevant requirements**: FR-003, FR-004
- **Affected surfaces**: `organisms/node-list.ts`, `pages/activation.page.ts`, `pages/effective-artifact.page.ts`
- **Sequencing/depends-on**: IC-02
- **Risks**: both pages are changed by open branches.

### IC-04 — The packs and their dependencies

- **Purpose**: the offering as a picture, with both directions named.
- **Relevant requirements**: FR-007, FR-009
- **Affected surfaces**: `organisms/pack-picture.ts`, `organisms/pack-names.ts`, `organisms/offering-table.ts`, `pages/offering.page.ts`, `e2e/`, `docs/architecture.md`, `README.md`
- **Sequencing/depends-on**: none; independent of IC-01 to IC-03
- **Risks**: issue 8 may want `pack-names.ts` too: whichever lands first brings it. Above about 40 packs the picture grows tall; the list remains.

## Rough size

The prototype took about 350 lines for A and C, without focus handling, replaced versions, comparison of moments or tests. For the product: about 700 lines of code, 700 to 900 lines of tests, the recorded graphs, and some 40 lines of documentation, in about four work packages. IC-04 is roughly a third of it.
