---
work_package_id: WP01
title: No class from pack text
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- NFR-002
- C-001
- C-002
- C-003
planning_base_branch: claude/mission-markdown-fixes
merge_target_branch: claude/mission-markdown-fixes
branch_strategy: Planning artifacts for this mission were generated on claude/mission-markdown-fixes. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-markdown-fixes unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
- T004
history:
- at: '2026-12-28T21:35:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: frontend-freddy
authoritative_surface: web-ui/src/app/ui/
create_intent:
- web-ui/src/app/ui/markdown-classes.spec.ts
execution_mode: code_change
owned_files:
- web-ui/src/app/ui/markdown-content.ts
- web-ui/src/app/ui/markdown-classes.spec.ts
- docs/architecture.md
role: implementer
tags: []
tracker_refs:
- '#25'
---

# Work Package Prompt: WP01 - No class from pack text

## ⚡ Do This First: Load Agent Profile

Load the assigned profile (`frontend-freddy`) with `/spk-charter-profile-load` (or `spec-kitty agent profile show frontend-freddy`) before anything else. Then read `AGENT.md`, `web-ui/AGENTS.md`, `docs/architecture.md`, and this mission's `spec.md` and `plan.md`.

## Branch Strategy

Planning branch and merge target: `claude/mission-markdown-fixes`. Work where `spec-kitty agent action implement` says; the topology is a single branch.

## Objective

No `class` from pack text reaches the page, and Markdown looks as it did. Design and rejected alternatives: `plan.md`.

## Subtasks

### T001 - Tests, red first (FR-001, FR-002)

New file `web-ui/src/app/ui/markdown-classes.spec.ts`. Parse the output into an element and compare the classes found with those the same Markdown gives without the raw HTML; do not compare strings of hostile output. Cases:

- inline (the issue's example), block, and inside a heading, list item, quote, table cell and link text;
- `<P ClAsS="fixed">`, `class=fixed`, `class="&#102;ixed"`, a second `class` attribute;
- unclosed: `<p class='` … `<p x='>fixed`, `<p class=` before a heading;
- raw `<pre><code class="language-evil">`;
- the exact class string of the renderer's own `h4`, on a raw `<h4>`;
- guards, green before and after: fence languages `js"class="fixed`, `a<form feed>fixed`, `js fixed`: the code element has the classes `font-mono` and one `language-…` only;
- guard: a raw `<p title='` swallows a paragraph, and the title is the HTML it swallowed with nothing added (this shows a mark that was not removed);
- guard: `<frameset>` at the start gives an empty string and no error;
- two calls draw two different random values.

Everything not named a guard must be red on the old code. For an unclosed tag, name the text that survives it; the swallowed element is gone.

Each case asserts that the text itself is still there, so that dropping everything would fail.

### T002 - Pin ordinary Markdown (FR-003)

For each element the renderer writes, its exact class today, next to a raw element whose class is dropped. In addition, compare the full HTML of one text without tasks and images before and after, once, and record the result; a stored copy of the full HTML would break on every restyling.

### T003 - Implementation

As in `plan.md`. Turn the renderer object into a function of the mark, without moving its lines. Give the fallback in `catch` its mark. Correct the comments that describe the flow.

### T004 - Document

In `docs/architecture.md`, under "Rules the code keeps", before "Feature boundaries": pack text is untrusted; it is shown as sanitised Markdown, and no class in it reaches the page.

## Rules

- Run the new tests on the unchanged code first and keep the failing output (assertion failures) for the handoff note.
- One product commit with code, tests and documentation. Do not touch `markdown-content.spec.ts`; do not reformat unrelated lines.
- No model names, personal details or machine paths.

## Definition of Done

`npm run build` and `npm test -- --watch=false` in `web-ui` pass without a budget warning; the red output is quoted in the handoff note.
