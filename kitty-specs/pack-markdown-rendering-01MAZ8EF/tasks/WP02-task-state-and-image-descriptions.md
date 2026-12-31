---
work_package_id: WP02
title: Task state and image descriptions as text
dependencies:
- WP01
requirement_refs:
- FR-004
- FR-005
- FR-006
- FR-007
- FR-008
- NFR-001
- NFR-002
- C-001
- C-002
- C-003
planning_base_branch: claude/mission-markdown-fixes
merge_target_branch: claude/mission-markdown-fixes
branch_strategy: Planning artifacts for this mission were generated on claude/mission-markdown-fixes. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-markdown-fixes unless the human explicitly redirects the landing branch.
subtasks:
- T005
- T006
- T007
history:
- at: '2026-12-28T21:35:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: frontend-freddy
authoritative_surface: web-ui/src/app/ui/
create_intent:
- web-ui/src/app/ui/markdown-tasks-images.spec.ts
execution_mode: code_change
owned_files:
- web-ui/src/app/ui/markdown-tasks-images.spec.ts
role: implementer
tags: []
tracker_refs:
- '#26'
---

# Work Package Prompt: WP02 - Task state and image descriptions as text

## ⚡ Do This First: Load Agent Profile

Load the assigned profile (`frontend-freddy`) with `/spk-charter-profile-load` (or `spec-kitty agent profile show frontend-freddy`) before anything else. Then read `AGENT.md`, `web-ui/AGENTS.md`, `docs/architecture.md`, and this mission's `spec.md` and `plan.md`.

## Branch Strategy

Planning branch and merge target: `claude/mission-markdown-fixes`. Work where `spec-kitty agent action implement` says; the topology is a single branch.

## Objective

A task says whether it is done and an image shows its description, both as plain text. Images stay blocked.

This package also edits `markdown-content.ts` and `docs/architecture.md`, which WP01 owns. It runs after WP01 on the same branch, so the two cannot collide.

## Subtasks

### T005 - Tests, red first

New file `web-ui/src/app/ui/markdown-tasks-images.spec.ts`:

- `- [x] ship it` reads "Done: ship it", `- [X]` too, `- [ ] write it down` reads "Not done: write it down"; the same in ordered, nested and loose lists, and once only for a task with two paragraphs;
- a plain item, and `- [x]` without text, get nothing added;
- the component shows both as well, because Angular sanitises a second time;
- HTML in a task keeps to the rules: no class, no handler;
- an image reads as its description, in a paragraph and as the text of a link; reference images too; there is no `img` and no `src`;
- `![a <b class="fixed">b</b> &amp; "c" <script>alert(1)</script>](x.png)` reads as written, with `&` for the entity, and creates no element;
- emphasis in a description is read without its marks; an image without a description gives nothing;
- `undefined` and `null` give an empty string (cast the argument, so that the test compiles on the old signature and fails there because it throws).

The absence of `img`, `src` and handlers is a guard: it holds before and after, and stands beside an assertion that is red.

### T006 - Implementation

`checkbox` and `image` in the renderer, as in `plan.md`. Hand the flattened description to the renderer's own `text`; do not write another escape.

### T007 - Missing text and documentation

`renderMarkdown` accepts `string | null | undefined` and answers `''` for missing text; its comment is then true. Extend the rule in `docs/architecture.md`: images are not loaded, their description stands in their place, and tasks say "Done:" or "Not done:".

## Rules

- Run the new tests on the unchanged code first and keep the failing output (assertion failures) for the handoff note.
- One product commit with code, tests and documentation. Do not touch `markdown-content.spec.ts`; do not reformat unrelated lines.
- No model names, personal details or machine paths.

## Definition of Done

`npm test` in `host`, and `npm run build` and `npm test -- --watch=false` in `web-ui` pass without a budget warning; the red output is quoted in the handoff note. The orchestrator runs axe, in light and dark, on a page with tasks and images before acceptance.
