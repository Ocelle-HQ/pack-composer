---
work_package_id: WP01
title: Delete at the revision of the list
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- FR-004
- FR-005
- FR-006
- FR-007
planning_base_branch: claude/mission-delete-unreadable
merge_target_branch: claude/mission-delete-unreadable
branch_strategy: Planning artifacts for this mission were generated on claude/mission-delete-unreadable. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-delete-unreadable unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
phase: Phase 1 - Fix
history:
- at: '2026-12-29T18:40:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: frontend-freddy
authoritative_surface: web-ui/src/app/features/charter/
create_intent:
- web-ui/src/app/features/charter/organisms/listed-activation.ts
- web-ui/src/app/features/charter/pages/delete-unreadable.spec.ts
execution_mode: code_change
owned_files:
- README.md
- docs/architecture.md
- web-ui/src/app/features/charter/organisms/index.ts
- web-ui/src/app/features/charter/organisms/listed-activation.ts
- web-ui/src/app/features/charter/organisms/write-outcome.ts
- web-ui/src/app/features/charter/pages/activation.page.ts
- web-ui/src/app/features/charter/pages/delete-unreadable.spec.ts
- web-ui/src/app/features/charter/state/activation-editor.ts
- web-ui/src/app/features/charter/state/activation.state.ts
- web-ui/src/app/ui/confirm-dialog.ts
role: implementer
tags: []
task_type: implement
tracker_refs: []
---

# Work Package Prompt: WP01 - Delete at the revision of the list

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show frontend-freddy` and `spec-kitty charter context --action implement --json`, and work by them.

## Objective

One repair in one product commit with its tests. Read `spec.md`, `plan.md`, `research.md`, `AGENT.md`, `web-ui/AGENTS.md` and the files you own.

## Subtasks

### T001 - Failing tests

`pages/delete-unreadable.spec.ts`, on `ActivationPage` with the fixture port and answers copied in shape from Charter (research R1, R2). The confirmation is in an overlay outside the page's element: look for it in `document`.

Red on the unfixed code:

- `500` on the read, the list with a revision: the page shows the revision, says that Charter refused to read, and "Delete" can be used. Once for each of the three codes, for a code Charter does not have, and for `422`.
- Confirmed: exactly one `deleteActivation` with the id and the revision in double quotes, then the page of all activations.
- The confirmation says that the activation was not read, and holds the revision.
- `412`: one delete, the words for this case, not "changed since this page read it"; "Read it again" asks for the activation and the list again and shows the new revision.
- The list answers another revision while the confirmation is open: the words and the write keep the one shown first.
- In `unreadable`; without a revision (the same words); not in the list; the list refused; the list unavailable: each says so, and "Delete" cannot be used.
- After an answer that never came, the list is read again too.
- One refused read asks for the list once. While both are read again, the section and "Delete" stay.
- An answer that comes after the address changed is not reported on the other activation's page, and the page stays.

Guards, each proved by a break. The first two are green before the repair too; the others need "Delete" to be there first:

- `401`, `403`, `404`, `503` and an unavailable read: the list is not asked and "Delete" cannot be used, although the list would hold a revision.
- A readable activation: the list is not asked; the delete names the entity tag of the read; the confirmation has the words of today.
- Cancelled: nothing is sent.
- In this state no other write is offered.
- The address changes while the confirmation is open: nothing is deleted, also when both activations have the same revision.

### T002 - The repair

As the plan's table says, with both documents in the same commit.

Commit: `fix(web-ui): delete an activation Charter cannot read, at the revision its list gives`.

### T003 - Proof

`red-proof.md` in the mission's folder: each test, red on what, and the message. Whole web suite, host tests and build at the commit.

## Rules

- Only `owned_files` change, and `red-proof.md`. Existing specs stay as they are.
- Strict types, no `any`. No Charter code is named in product code.
- No personal data, machine paths, AI model names or mission names in product or test files or in commit messages.
- Never run `playwright install`.

## Definition of Done

- One product commit, green by itself, with red proof. Whole suite, host tests and build pass, without a budget warning.

## Review guidance

- Can a revision be sent that the confirmation did not show, or for another activation?
- Is any other write open in this state? Is anything different for a readable activation?
- Break each part alone: does a test fail for that reason?
