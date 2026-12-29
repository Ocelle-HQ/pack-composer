---
work_package_id: WP01
title: The notice asks only for what is not done
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- FR-004
- FR-005
- NFR-001
- NFR-002
- C-001
- C-002
planning_base_branch: claude/mission-register-stale-notice
merge_target_branch: claude/mission-register-stale-notice
branch_strategy: Planning artifacts for this mission were generated on claude/mission-register-stale-notice. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-register-stale-notice unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
- T004
history:
- at: '2026-12-29T21:25:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: frontend-freddy
authoritative_surface: web-ui/src/app/features/charter/
create_intent: []
execution_mode: code_change
owned_files:
- web-ui/src/app/features/charter/state/registration.state.ts
- web-ui/src/app/features/charter/organisms/registration-status.ts
- web-ui/src/app/features/charter/pages/registration.page.ts
- web-ui/src/app/features/charter/pages/registration.spec.ts
- docs/architecture.md
role: implementer
tags: []
tracker_refs: []
---

# Work Package Prompt: WP01 - The notice asks only for what is not done

## Do This First: Load Agent Profile

Load the assigned profile (`frontend-freddy`) with `/spk-charter-profile-load` (or `spec-kitty agent profile show frontend-freddy`) before anything else. Then read `AGENT.md`, `web-ui/AGENTS.md`, `docs/architecture.md`, and this mission's `spec.md`, `plan.md` and `research.md`.

## Objective

After Charter refused a registration with 412, the notice asks for a reading only while there is none. The states, the words and the focus are in `plan.md`, "Design".

## Subtasks

### T001 - Tests first

In `pages/registration.spec.ts`. Change the one pinned test as `research.md` says. Add, on the rendered page:

- the reading after the 412 waits: no request, no button, and the page says that it reads; then it succeeds: the words of `read`, no button, Charter's refusal still shown, and the next registration names the new revision;
- the same for a 412 that ends an accepted registration;
- the reading fails (offering refused, offering unavailable, the pack alone unreadable): the words of `unread` with the button; pressed, both stay while it waits; when it fails again, both and the focus stay; when it succeeds, the words of `read`, and the focus is on the registration's heading, without scrolling;
- focus that the person moved meanwhile stays;
- the other "Read it again" of the page ends the request too;
- a pack that Charter no longer holds counts as read;
- a creation refused because somebody registered the pack meanwhile, and a pack the offering does not name after the reading either; a refused preview;
- a second failure of another kind keeps the same button and its focus;
- a refusal other than 412 has no notice.

Run them against the unchanged code and keep the assertion failures.

### T002 - The state and the words

`state/registration.state.ts`: a computed signal beside `held`. `organisms/registration-status.ts`: an input for it, three wordings, the button only for `unread`.

### T003 - The focus

`pages/registration.page.ts`: `asked` remembers where focus goes. The notice's button uses the same way as the page's other one, with the registration's heading.

### T004 - Document

`docs/architecture.md`, "Registration names a precondition too": what the notice asks for and when, and where the focus goes.

## Rules

- Tests land in the same commit as the code. Never weaken, skip or delete a test.
- Change only the lines this needs: pull request 40 rewrites the same places.
- No port or host change, and no added reading.
- No model names, personal details or machine paths in code or commits.

## Definition of Done

`cd web-ui && npm run build && npm test -- --watch=false` and `cd host && npm test` pass; the red output is quoted in the handoff note. The orchestrator runs axe on the built page in the three states; do not claim it.
