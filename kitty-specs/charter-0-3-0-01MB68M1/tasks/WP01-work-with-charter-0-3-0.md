---
work_package_id: WP01
title: The repair on the new main, named for 0.3.0
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- FR-004
- FR-005
- FR-006
- FR-007
- NFR-001
- NFR-002
- NFR-003
- C-001
- C-002
- C-003
planning_base_branch: claude/mission-charter-0-3-0
merge_target_branch: claude/mission-charter-0-3-0
branch_strategy: Planning artifacts for this mission were generated on claude/mission-charter-0-3-0. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-charter-0-3-0 unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
- T004
- T005
phase: Phase 1 - Fix
history: []
agent_profile: frontend-freddy
authoritative_surface: web-ui/src/app/features/charter/
create_intent:
- web-ui/src/app/features/charter/data-access/effective-standing.spec.ts
- web-ui/src/app/features/charter/organisms/artifact-body.spec.ts
- web-ui/src/app/features/charter/pages/item-page.spec.ts
- web-ui/src/app/features/charter/pages/connection-version.spec.ts
execution_mode: code_change
owned_files:
- web-ui/src/app/app.spec.ts
- web-ui/src/app/features/charter/data-access/**
- web-ui/src/app/features/charter/organisms/**
- web-ui/src/app/features/charter/pages/**
- web-ui/src/app/features/charter/state/activation.state.ts
- web-ui/src/app/features/charter/testing/**
- web-ui/e2e/accessibility.spec.ts
- host/src/config.mjs
- docs/architecture.md
- README.md
role: implementer
tags: []
task_type: implement
tracker_refs: []
---

# Work Package Prompt: WP01 - The repair on the new main, named for 0.3.0

## Do This First: Load Agent Profile

Run `spec-kitty agent profile show frontend-freddy` and work by it.

## Subtasks

### T001 - The standing, the links and the body

Three commits, from `5ebfbd82`, `1579a5e7` and `bdd7ff21` of `claude/charter-0-2-0`. Join the tests as the plan's table says. In the first commit the stand-in answers a mission type's standing at `effectiveArtifact`, and the rule "The page of an artefact under an activation shows only what Charter answered" in `docs/architecture.md` says what 0.3.0 and what rc.10 answers.

### T002 - The version

`PINNED_CONTRACT_VERSION` is `0.3.0`; the stand-in takes the constant, and one test names the version itself. README names the version and those that were tried. The e2e check of the connection page looks beside the term "Service". Comments that name rc.10 as the contract name 0.3.0; those that say what rc.10 answered stay. The comments on the kinds whose body is read under the activation say why these. In `activation.state.ts` they change when no open branch gets a new conflict.

### T003 - The lifecycle

From `a8d0d516`; the stand-in's mission type has its lifecycle under the contract's name. This commit can be left out alone.

### T004 - README and the host's message

README's part on registration starts `spec-kitty-charter-service-0.3.0.jar` and names Open Packs `v0.8.0`, as does the host's message. Run every command as written, from an empty directory, until packs stand on the offering.

### T005 - Proof

`red-proof.md`: each new test for a fault on the code before its repair, and a break for each guarantee that a joined test took over. `research/charter-0-3-0.md`: the finished pages with 0.3.0, 0.2.0 and rc.10, reads and writes. `npm run test:a11y`.

## Definition of Done

Web tests, host tests and build pass at each product commit; `npm run test:a11y` passes at the last. The files of C-002 equal `main`.
