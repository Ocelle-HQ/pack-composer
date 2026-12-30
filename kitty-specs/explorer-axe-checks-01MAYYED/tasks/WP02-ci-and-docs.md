---
work_package_id: WP02
title: CI job and documentation
dependencies:
- WP01
requirement_refs:
- FR-009
- FR-010
- C-006
- C-007
planning_base_branch: claude/mission-15-axe-checks
merge_target_branch: claude/mission-15-axe-checks
branch_strategy: Planning artifacts for this mission were generated on claude/mission-15-axe-checks. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-15-axe-checks unless the human explicitly redirects the landing branch.
subtasks:
- T007
- T008
- T009
phase: Phase 2
history: []
agent_profile: node-norris
authoritative_surface: .github/workflows/
create_intent: []
execution_mode: code_change
owned_files:
- .github/workflows/ci.yml
- README.md
- web-ui/README.md
- docs/architecture.md
role: implementer
tags: []
task_type: implement
tracker_refs: []
---

# Work Package Prompt: WP02 – CI job and documentation

## ⚡ Do This First: Load Agent Profile

Use the `/spk-charter-profile-load` skill to load the profile in the frontmatter, and follow it before you read on.

- **Profile**: `node-norris`
- **Role**: `implementer`
- **Agent/tool**: `claude`

## Objective

The check from WP01 runs as its own job on every pull request, and the documentation names the command.

## Branch Strategy

Planning happened on `claude/mission-15-axe-checks`; the finished work merges back there.

## Subtasks

### T007 – CI job

`.github/workflows/ci.yml`: a third job, `accessibility`, named `Web UI (accessibility checks)`, between `web-ui` and
`host`. Copy the `web-ui` job's style: same runner, working directory, checkout, Node setup and Install step with its
token. Then:

- `npx --no-install playwright install --with-deps --only-shell chromium` (the locked version's own browser);
- `npm run test:a11y`.

The token stays on the Install step only. Do not add or change `permissions`, triggers or the other jobs.

### T008 – Documentation

- `README.md`, "Working on the web UI": extend the `Tests:` sentence with `npm run test:a11y` and that it checks every
  page with axe in a browser, in light and dark, without a Charter.
- `web-ui/README.md`: the command in the list, and one line for `npx playwright install chromium`, needed once.
- `docs/architecture.md`: in the `testing/` row, say that `src/main.fixture.ts` starts the app with it and that production
  code never imports it. Add the rule that every page is checked with axe in both themes and that a new page or tab must
  be added to the check.

Plain language, the files' own line width, no reformatting.

### T009 – Proof

- The workflow parses as YAML, and its diff holds only the new job.
- In `web-ui`, from a clean `npm ci --prefer-offline --no-audit --no-fund`, `npm run test:a11y` passes. Do not run
  `playwright install` here; check with `npx --no-install playwright install --help` that the flags exist in the locked
  version.

## Definition of Done

- T007 to T009 done, one commit, a clean `git status`. State that the job itself has not run in CI.

## Reviewer guidance

- Permissions and token scope unchanged; commands match the package scripts; every documented command exists.
