---
work_package_id: WP02
title: Markdown behaviour and safety
dependencies: []
requirement_refs:
- FR-011
- FR-012
planning_base_branch: claude/mission-16-test-gaps
merge_target_branch: claude/mission-16-test-gaps
branch_strategy: Planning artifacts for this mission were generated on claude/mission-16-test-gaps. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-16-test-gaps unless the human explicitly redirects the landing branch.
subtasks:
- T008
- T009
- T010
phase: Phase 1 - Tests
history:
- at: '2026-12-28T18:30:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: frontend-freddy
authoritative_surface: web-ui/src/app/ui/
create_intent: []
execution_mode: code_change
owned_files:
- web-ui/src/app/ui/markdown-content.spec.ts
role: implementer
tags: []
task_type: implement
tracker_refs: []
---

# Work Package Prompt: WP02 - Markdown behaviour and safety

## ⚡ Do This First: Load Agent Profile

Use the `/spk-charter-profile-load` skill (or `spec-kitty agent profile show frontend-freddy`) to load the profile `frontend-freddy`, role implementer, and behave by it before reading on.

## Objective

Rewrite `ui/markdown-content.spec.ts` so that it checks structure, text and safety and pins no styling name. Restyling must break nothing; losing structure, text, styling as a whole, or sanitising must fail. Read `spec.md`, `research.md`, `AGENT.md`, `web-ui/AGENTS.md`, `ui/markdown-content.ts` and the current spec.

## Branch Strategy

Work in the workspace that `spec-kitty agent action implement WP02` names. Planning base and merge target: `claude/mission-16-test-gaps`.

## Subtasks

### T008 - Structure and text (FR-011)

Parse the string `renderMarkdown` returns into a detached element and query it. Text checks are exact.

- Headings: each depth from 1 to 6 gives its own level, with its text.
- A paragraph, and text with no Markdown in it, give exactly one `<p>` with the text intact.
- Unordered and ordered lists: right element, right items in order. An ordered list starting at 3 keeps its start.
- Blockquote. Inline code is `code` outside `pre`; a fence is `pre > code`, content exact, and the fence's language kept as a `language-` class (it comes from the input, so it may be checked).
- A table: headers in `th`, cells in `td`, in the right order; column alignment kept.
- Emphasis, strong and a safe `https` link with its address and label.
- One check that styling survives at all: every kind of element the renderer styles carries some non-empty class. No class name in the check. Without names too: levels 5 and 6 are styled as level 4, and an ordered list is styled differently from an unordered one.
- The component: puts the rendered content on the page, and renders nothing for blank text, `null` and `undefined`, with a populated control. Keep the realistic pack text as one case.

### T009 - Safety (FR-012)

On `renderMarkdown` itself: Angular sanitises `[innerHTML]` again, so a component test would hide a missing sanitiser. Every case has harmless text around the unsafe part and checks that it survives.

- `<script>` and its content gone; `<style>`, `<iframe>`, `<form>`, `<input>`, `<svg>` elements gone.
- Event handlers and `style` attributes gone from **allowed** elements (`<p onclick>`, `<a onmouseover>`), the element and its text kept. Keep the existing `<img onerror>` case.
- `javascript:` gone from a Markdown link and from a raw `<a href>`, also written with entities or mixed case; `data:` and `vbscript:` links too. The label stays. A safe link on the same fixture keeps its address.
- Markup in inline code and in a fence shows as text and creates no element. A fence language that tries to close the attribute creates none either. Use an allowed tag such as `<em>` as the payload: the sanitiser would hide a forbidden one. Put text before a `<style>`.
- Do not pin that `class` from raw HTML survives, that task-list checkboxes or image alt text vanish, or what `undefined` does to the function (reported). If a listed case turns out not to be handled today, leave it out and report it.

### T010 - Assertion map, mutation list and proof

- Assertion map (to the scratch path the orchestrator gives you): a table with **every** `expect` of the old spec, the behaviour it protected, and the new test that protects it, or why it went.
- Mutations as described under Proof. Include at least: sanitiser removed; each group of forbidden tags allowed; `style` and handlers allowed; `href`, `class`, `start`, `align` disallowed; the escape dropped in code spans, fences and fence language; heading level fixed; `ol` and `ul` swapped; `th` and `td` swapped; text dropped; the wrapper always rendered for blank text (removing only the `trim()` changes nothing).
- Restyling control, reported separately: change each styling constant's class names to another non-empty name (in the runner a mutation marked `"harmless": true` on each constant; the typography constants are imported, so shadow or edit them where `markdown-content.ts` uses them, or name the library file as `../../libs/...`); all tests stay green.

## Rules for every test

- Only the files in `owned_files` change. Never edit product code, the fixture adapter or another spec, not even for a moment: mutations happen in the runner's private copies.
- Follow the existing specs: Vitest globals, `TestBed`, `FixtureCharterPort` with overridden answers, two-space indent, single quotes, plain sentence titles that say the behaviour. Strict types, no `any`.
- No real-time waits. A zero-delay turn of the event loop is allowed; polling uses `vi.useFakeTimers()` with `vi.useRealTimers()` in a `finally` or `afterEach`.
- Every "nothing happens" check has a positive control on the same fixture.
- Keep it small: share a set-up function inside a file, use `it.each` for variants, no new helper files. Comment only what the code cannot say.
- If a test shows a defect in the product, do not bend the test and do not pin the defect: leave that check out and report it.
- No personal data, machine-local paths, issue numbers, AI model names or mission names in the test files.

## Proof

Write the mutation list to the scratch path the orchestrator gives you (it is stored with the mission afterwards). Format (read the head of `mutate.py`); `specs` lists **every** spec file of this package:

```json
{"specs": ["features/charter/state/paged-list.spec.ts"], "mutations": [
{"id": "M01", "why": "later page replaces the rows", "file": "features/charter/state/paged-list.ts", "find": "exact text occurring once", "replace": "...", "spec": "features/charter/state/paged-list.spec.ts", "red": ["part of one test's full name"]}
]}
```

- At least one mutation per test, and one per independent guard or clause of a requirement. Choose the plausible wrong implementation, not one that merely crashes. It must compile. Only an assertion counts as red, so check that a thing exists before using it.
- Titles are unique: put the variant in each `it.each` title. `"harmless": true` is only for restyling.
- The run must report 0 problems: `python3 kitty-specs/charter-test-gaps-01MAYYAM/mutation/mutate.py web-ui <scratch>/mut <list>`. It checks that specs are green unmutated, that each named test goes red by an assertion, and that no test was never red. Read each failure message: it must be about the behaviour.
- Then, from `web-ui/`: `npm test -- --watch=false` and `npm run build` pass, and `git status --short` shows only owned files.

## Definition of Done

- No styling name in the spec, the map is complete, the runner reports 0 problems, restyling breaks nothing, the full suite and the build pass.

## Review guidance

- Compare the old spec with the map line by line. Look for a safety test that an empty rendering would pass.
