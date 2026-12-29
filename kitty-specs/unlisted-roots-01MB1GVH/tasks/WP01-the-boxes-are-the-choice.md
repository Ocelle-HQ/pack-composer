---
work_package_id: WP01
title: The boxes are the choice
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- FR-004
- FR-005
- FR-006
- FR-007
- FR-008
- FR-009
planning_base_branch: claude/mission-unlisted-roots
merge_target_branch: claude/mission-unlisted-roots
branch_strategy: Planning artifacts for this mission were generated on claude/mission-unlisted-roots. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-unlisted-roots unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
- T004
phase: Phase 1 - Fix
history:
- at: '2026-12-29T18:40:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: implementer-ivan
authoritative_surface: web-ui/src/app/features/charter/
create_intent:
- web-ui/src/app/features/charter/organisms/pack-chooser-unlisted.spec.ts
- web-ui/src/app/features/charter/organisms/pack-chooser-restart.spec.ts
- web-ui/src/app/features/charter/pages/activation-roots.spec.ts
execution_mode: code_change
owned_files:
- docs/architecture.md
- web-ui/src/app/features/charter/organisms/pack-chooser.ts
- web-ui/src/app/features/charter/organisms/pack-chooser-unlisted.spec.ts
- web-ui/src/app/features/charter/organisms/pack-chooser-restart.spec.ts
- web-ui/src/app/features/charter/pages/activation.page.ts
- web-ui/src/app/features/charter/pages/activation-roots.spec.ts
- web-ui/src/app/features/charter/pages/refused-root-packs.spec.ts
- web-ui/src/app/features/charter/state/activation.state.ts
role: implementer
tags: []
task_type: implement
tracker_refs:
- '#46'
- '#47'
- '#52'
---

# Work Package Prompt: WP01 - The boxes are the choice

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show implementer-ivan` and `spec-kitty charter context --action implement --json`, and work by them.

## Objective

Three small repairs, each in one product commit with its tests. Read `spec.md`, `plan.md`, `research.md`, `AGENT.md`, `web-ui/AGENTS.md` and the files you own.

## Branch Strategy

Work in the workspace that `spec-kitty agent action implement WP01` names. Merge target: `claude/mission-unlisted-roots`.

## Subtasks

### T001 - A box for every stored root (#46; FR-001 to FR-006)

Red first, in `organisms/pack-chooser-unlisted.spec.ts` (stored `gone`, `foundation`; offering `foundation`, `python`):

- One box each for `foundation`, `python`, `gone`, in this order; `foundation` and `gone` ticked; only the label of `gone` says "not in the offering", and it says nothing more.
- After ticking `python` the count says 3 and three boxes are ticked. After also unticking `gone`, 2 and two.
- Untick `gone`, save: `['foundation']` is sent. Untick and tick it again: Save is disabled.
- With an offering without packs both stored roots have a marked box and can be taken out.
- When the offering changes and `foundation` leaves it, its box stays and is now marked; when it is back, the mark is gone. The same for `python`, ticked and not stored: it is counted and sent, and when it is unticked its box stays.

Guard, proved by a break: ticking `python` and saving sends `gone`, `foundation`, `python`.

On the page, in `pages/activation-roots.spec.ts` (fixture port): with an offering without packs the stored root is shown and can be taken out, together with the message; what is sent for a root that was taken out names the others with all the document said of them; a refused save (`422 activation_invalid`, `/packs/0/packId`, `unknown_pack`, as Charter answered) shows pointer, code and detail, and the three boxes are still ticked. Guards: "New activation" shows no mark and ticks nothing; no chooser with neither packs nor roots (break: no condition).

Then the repair as the plan says, the changes in `refused-root-packs.spec.ts`, and the bullet "Writes are intentions" (inner lines only) in `docs/architecture.md`: every root has a box, an unlisted one is marked, and a save sends what is ticked.

Commit: `fix(web-ui): show every pack an activation builds on, also one not on offer`.

### T002 - "Read again" (#47; FR-007, FR-008)

Red first:

- Page: "Read again" reads the offering once more and the boxes follow it; so does "Read it again" after a `412`.
- Page: a choice survives an offering that cannot be read. The chooser therefore stands outside the offering's answer, which T001 does already.
- Page: while the activation is being read again, after a save too, the boxes and Save are disabled.
- Chooser (`pack-chooser-restart.spec.ts`): with an unsaved choice, other stored roots: the boxes start again and a status says "The stored packs changed, so your choice starts again from them."; the next tick takes the message away. The status element is there before.

Guards, each proved by a break: a write does not read the offering; an unsaved choice stays when "Read again" brings the same answers; no message when the stored roots become what was chosen (a save), nor when there was no unsaved choice.

Then `reloadAll()` with the offering and the private `reloadActivation()` for `perform()`, the disabled state, the message, and the documentation. The button's line stays as it is.

Commit: `fix(web-ui): read the packs on offer again with an activation`.

### T004 - A failed read of the activation (#52; FR-009; after T002, before the proof)

Red first, in `pages/activation-roots.spec.ts`: with an unsaved choice, the activation is read again and Charter refuses, or does not answer. The section says so (and offers "Try again" when there was no answer). Once the activation can be read, the choice is still there. Guard, proved by a break: another activation starts from what it stores.

Then the frame around the section's content, the roots last read of the same activation, and "also when a read fails" in the documentation.

Commit: `fix(web-ui): keep an unsaved choice of packs when an activation cannot be read again`.

### T003 - Proof

Write `red-proof.md` in the mission's folder: each test, red on what (unfixed code, or the break for a guard), and the message. Run the web suite and the build at each commit and the host tests at the end.

## Rules

- Only `owned_files` change, and `red-proof.md`. Existing specs stay as they are, but for the expectations of `refused-root-packs.spec.ts` that the plan names.
- The first `span` of a label stays the pack's id: tests on an open branch find boxes by it.
- Follow the existing specs: Vitest globals, `TestBed`, plain sentence titles. Strict types, no `any`.
- No personal data, machine paths, AI model names or mission names in product or test files or in commit messages.
