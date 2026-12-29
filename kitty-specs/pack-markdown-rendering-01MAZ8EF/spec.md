# Mission Specification: Pack Markdown: no classes from pack text, visible task state and image descriptions

**Mission Branch**: `claude/mission-markdown-fixes`
**Created**: 2026-12-28
**Status**: Draft
**Input**: Upstream issue #25 (pack Markdown can restyle the page through `class`) and upstream issue #26 (pack Markdown loses task-list state and image descriptions).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Pack text cannot restyle the page (Priority: P1)

A person reads the text of a pack they do not trust yet. Whatever HTML the text carries, it stays inside its place: it cannot take over the application's own styles, for example to lay a link over the whole page.

**Why this priority**: A link that covers the page takes every click. The project charter says that pack content never changes the page around it (PC-008); today it can.

**Independent Test**: Show pack text that carries `class` in every position Markdown accepts, and look for any class that the application did not write.

**Acceptance Scenarios**:

1. **Given** pack text with `<a class="fixed inset-0 z-50" href="https://example.com/">x</a>`, **When** it is shown, **Then** the link is an ordinary link in its paragraph, without a class.
2. **Given** pack text with `class` on a block, or inside a heading, list, quote or table, **When** it is shown, **Then** none of these classes is on the page.
3. **Given** pack text that repeats exactly what the application writes for its own elements, **When** it is shown, **Then** its class is not taken for the application's.
4. **Given** ordinary Markdown, **When** it is shown, **Then** it looks as it did before.

---

### User Story 2 - See which tasks are done (Priority: P2)

A person reads a task list in a pack and can tell a finished task from an open one, by eye and with a screen reader.

**Why this priority**: The text now says the same for both, so the reader is told nothing or is misled.

**Independent Test**: Show a task list with a finished and an open task and read it as text.

**Acceptance Scenarios**:

1. **Given** `- [x] ship it` and `- [ ] write it down`, **When** they are shown, **Then** they read "Done: ship it" and "Not done: write it down".
2. **Given** tasks in a numbered, nested or spaced list, **When** they are shown, **Then** each has its state once, before its text.
3. **Given** a list without tasks, **When** it is shown, **Then** nothing is added.

---

### User Story 3 - Read what an image shows (Priority: P2)

A person reads a pack whose text has images. Images stay blocked, and their descriptions are shown in their place.

**Why this priority**: The description is there for whoever cannot see the image, and here nobody can.

**Independent Test**: Show text with an image and check that its description is there and that nothing was loaded.

**Acceptance Scenarios**:

1. **Given** `![A diagram of the layers](layers.png)`, **When** it is shown, **Then** the text reads "A diagram of the layers" and no image is on the page or requested.
2. **Given** a description with HTML in it, **When** it is shown, **Then** the HTML is text and creates no element.
3. **Given** a linked image, **When** it is shown, **Then** the link carries the description.

### Edge Cases

- HTML with an unclosed quotation mark swallows elements the application writes after it: still no class from the text, and nothing of the application's own bookkeeping is shown. A broken tag may end up with the style of the Markdown element it swallowed, which the text could have asked for in Markdown anyway.
- The language of a code block is kept as one name of the form `language-…`, which no style of the application uses; it can bring no other class.
- Two texts shown one after the other do not influence each other.
- An image without a description shows nothing, as before.
- A character written as an entity in a description (`&amp;`) reads as that character.
- A task with several paragraphs has its state on a line of its own, above the first.
- `- [x]` without text is no task in Markdown and is shown as written.
- Images side by side, and a forced line break inside a description, are joined without a space, as browsers do with alternative text.
- Text the sanitiser gives nothing back for (a leading `<frameset>`) gives nothing and no error, as before.
- Missing text (`undefined`, `null`) gives nothing and no error.

## Requirements *(mandatory)*

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | No class from pack text | As a reader, I want no `class` written in pack text to reach the page, wherever it stands, so that the text cannot restyle the page. | High | Open | [build] | no |
| FR-002 | No imitation, no leak | As a reader, I want pack text unable to pass its classes off as the application's, and one text unable to affect the next, so that FR-001 cannot be worked around. | High | Open | [build] | no |
| FR-003 | Own styling unchanged | As a reader, I want Markdown to look as it did, so that the fix costs nothing. | High | Open | [ratchet] | yes; paired with FR-001 on the same fixture |
| FR-004 | Task state as text | As a reader, I want each task to say "Done:" or "Not done:" before its text, so that I can tell them apart by eye and by ear, without colour. | High | Open | [build] | no |
| FR-005 | Image description as text | As a reader, I want an image's description in its place, so that I know what it shows. | High | Open | [build] | no |
| FR-006 | Images stay blocked | As a reader, I want no image element on the page and none requested, so that a pack cannot call out. | High | Open | [ratchet] | yes; paired with FR-005 on the same fixture |
| FR-007 | Descriptions and tasks are untrusted | As a reader, I want HTML in a description shown as text, and HTML in a task held to the rules of all pack text, so that neither is a way in. | High | Open | [build] | no |
| FR-008 | Missing text gives nothing | As a developer, I want the rendering function to keep its promise not to throw, for missing text too, so that a page does not break. | Low | Open | [build] | no |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Accessible | 0 new axe violations on a page with task lists and images, in light and dark. | Accessibility | High | Open |
| NFR-002 | No regressions | 100% of the existing web UI and host tests pass, none skipped, weakened or edited. | Quality | High | Open |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | Sanitiser and policy stay | The sanitiser and the content security policy keep their part; nothing newly allowed goes through them. | Security | High | Open |
| C-002 | No new dependency | No runtime dependency is added. | Technical | High | Open |
| C-003 | Small diff | The change stays in the Markdown renderer, its new tests and the documentation, and merges with the three open pull requests. | Scope | High | Open |

## Success Criteria *(mandatory)*

- **SC-001**: Of all tried ways to bring a class in through pack text, none puts one on the page. - [build] · no-op passable: no
- **SC-002**: The HTML the application writes for Markdown without tasks and images is the same, character for character, before and after. - [ratchet] · no-op passable: yes; paired with SC-001
- **SC-003**: Read as plain text, a finished and an open task differ, and every described image is present. - [build] · no-op passable: no

## Assumptions

- The two issues are separate, each with one commit. In #26 the image example lost its leading `!` when it was filed; it means an image.
- How tasks look was left to this mission: words, because they need no colour, icon or hidden text and are read out like the rest.
- Out of scope: images and check boxes written as raw HTML (`<img alt>`, `<input>`), which stay removed; other attributes of raw HTML (`title`, `align`, `data-*`, `aria-*`); a linked image without a description, whose link stays empty.
