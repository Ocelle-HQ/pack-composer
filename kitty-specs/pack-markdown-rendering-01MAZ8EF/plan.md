# Implementation Plan: Pack Markdown: no classes from pack text, visible task state and image descriptions

**Branch**: `claude/mission-markdown-fixes` | **Date**: 2026-12-28 | **Spec**: [spec.md](spec.md)

## Summary

The renderer marks each class it writes with a random mark made for that one call. After sanitising, a class without the mark is removed, and the marks are taken out. Tasks and images are rendered as plain text in the renderer, instead of as elements that the sanitiser removes.

## Technical Context

**Language/Version**: TypeScript, Angular 22
**Primary Dependencies**: `marked`, `dompurify` (both present); none added
**Storage**: N/A
**Testing**: `ng test` (Vitest, jsdom); each behaviour shown red first. The axe checks of pull request 22 on the merged tree, in the preinstalled browser
**Target Platform**: Current browsers, served by the loopback host
**Project Type**: web
**Performance Goals**: One extra pass over the elements that carry a class; no visible difference
**Constraints**: `ui/` knows no domain word; no global sanitiser hook
**Scale/Scope**: One file, two new test files, one paragraph of documentation

## Charter Check

- PC-008 (pack content is untrusted): broken today, repaired by WP01.
- PC-007 (accessible): state and description are words in the text.
- PC-009, PC-010, PC-015: tests first, documentation in the same commit, smallest change. No violation.

## Project Structure

```
docs/architecture.md                       # one rule: pack text is untrusted
web-ui/src/app/ui/
├── markdown-content.ts                    # the renderer
├── markdown-classes.spec.ts               # new: #25
└── markdown-tasks-images.spec.ts          # new: #26
```

**Structure Decision**: The existing renderer file. `markdown-content.spec.ts` is not touched, because pull request 23 rewrites it.

## Design

### Classes (#25)

- `renderMarkdown` makes a mark with `crypto.getRandomValues` (also there on an address that is not a secure context, unlike `randomUUID`) and builds the renderer for it. Nothing is shared between calls.
- The renderer, and the fallback for text that cannot be parsed, write `class="<mark> …"`.
- DOMPurify gets the same lists and answers its body element (`RETURN_DOM`). `class` is removed from every element whose value does not start with the mark. For text that starts with `<frameset>` it answers no element at all; the result is then an empty string, as today. Otherwise the result is the body's `innerHTML`, as before, with every mark removed. That includes marks inside a `title` that swallowed the application's own HTML.
- Pack text cannot know the mark: it exists only after the text has arrived, and it never leaves the call.

| Alternative | Why not |
|---|---|
| Forbid `class`, assign classes by tag name afterwards | Raw HTML would gain styling it does not have; the fence language would be lost or taken from pack text |
| Strip `class` in the renderer's HTML token | An unclosed raw tag brings a class in as `class=` |
| Allow only the exact class strings the application writes | Pack text can write the same strings |
| A sanitiser hook | Shared by everything that uses the sanitiser |

The fence language stays one `language-…` token: the split at white space and the escaping are there already.

### Tasks and images (#26)

- `checkbox` answers `Done: ` or `Not done: `. It covers tight, loose, ordered and nested lists.
- `image` flattens the description with the text renderer, as `marked` does for `alt`, and hands it to the renderer's own `text`, which escapes markup and does not escape an entity twice.
- `renderMarkdown` answers an empty string for missing text; its type says so.

## Implementation Concern Map

### IC-01 - Classes

- **Purpose**: No class from pack text on the page.
- **Relevant requirements**: FR-001, FR-002, FR-003
- **Affected surfaces**: `markdown-content.ts`, `markdown-classes.spec.ts`, `docs/architecture.md`
- **Sequencing/depends-on**: none
- **Risks**: A mark left in the output; the fallback without a mark.

### IC-02 - Tasks, images, missing text

- **Purpose**: Show what the sanitiser drops.
- **Relevant requirements**: FR-004, FR-005, FR-006, FR-007, FR-008
- **Affected surfaces**: `markdown-content.ts`, `markdown-tasks-images.spec.ts`, `docs/architecture.md`
- **Sequencing/depends-on**: IC-01 (same file)
- **Risks**: Unescaped description text; entities escaped twice.
