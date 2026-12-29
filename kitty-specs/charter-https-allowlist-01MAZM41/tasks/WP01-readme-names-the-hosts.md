---
work_package_id: WP01
title: README names the hosts
dependencies: []
requirement_refs:
- FR-001
- FR-002
- FR-003
- FR-004
- NFR-001
- NFR-002
- C-001
- C-002
planning_base_branch: claude/mission-17-https-allowlist
merge_target_branch: claude/mission-17-https-allowlist
branch_strategy: Planning artifacts for this mission were generated on claude/mission-17-https-allowlist. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-17-https-allowlist unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
history:
- at: '2026-12-29T01:00:00Z'
  actor: system
  action: Prompt generated via /spec-kitty.tasks
agent_profile: scribe-sally
authoritative_surface: README.md
create_intent: []
execution_mode: code_change
owned_files:
- README.md
role: implementer
tags: []
tracker_refs:
- '#17'
---

# Work Package Prompt: WP01 - README names the hosts

## Do This First: Load Agent Profile

Load the assigned profile (`scribe-sally`) with `spec-kitty agent profile show scribe-sally` before anything else. Then read `AGENT.md`, `.kittify/charter/charter.md`, and this mission's `spec.md`, `plan.md` and `research/evidence.md`.

## Branch Strategy

Planning branch and merge target: `claude/mission-17-https-allowlist`. The topology is a single branch.

## Objective

The README's paragraph on registration, in "Running locally" after the table of variables, tells a person how to start Charter so that registering from the index works.

## Subtasks

### T001 - The paragraph (FR-001 to FR-004)

Say, in this order and in plain words:

1. what is there today: registration must be on, the token needs `offering:publish`; from the index, Charter fetches the archive itself, which needs its https source on for the hosts it comes from;
2. stop the Charter of step 1 and start it like this instead, from the same directory and with the same token; a `bash` block with the `CHARTER_TOKEN=... java -jar ...` command of step 1, without the line that makes the token, plus `--charter.registration.enabled=true`, `--charter.pack-sources.https.enabled=true` and `--charter.pack-sources.https.allowed-hosts=github.com,release-assets.githubusercontent.com`;
3. why two hosts: GitHub redirects the download to the second, and Charter checks every redirect against the list. GitHub can change that host; Charter then refuses with `host_not_allowed`;
4. the versions it was tested with, `service-v0.1.0-rc.10` and Open Packs `v0.4.0`; that the host lists the latest release by default, whose packs that service may refuse (it refused `foundation` of `v0.6.0`); and a second `bash` block that starts the host of step 3 again with `OPEN_PACKS_RELEASE=v0.4.0` in front. Do not name service rc.13: the interface is written for rc.10;
5. what is there today: without this, Charter refuses and says so, and an uploaded archive works instead.

Match the README's line width (about 120) and British spelling. Change no other line.

### T002 - Follow it (NFR-001)

In a new folder that holds only the service jar: run the README's step 1, stop Charter, run the new Charter command, then the new host command from the repository root. Every command comes from the README; only `<path to charter.token>` is filled in. Register `foundation` and `testing` on the Register page in a browser. The session that runs the mission does this and records it in `research/evidence.md`.

### T003 - Merges (NFR-002)

Try a merge of the change with each of `claude/18-registration-display`, `claude/15-axe-checks`, `claude/16-test-gaps`, `claude/explorer-fixes` and `claude/markdown-fixes`, and with all of them. The session that runs the mission records the result in `research/evidence.md`.

## Rules

- One product commit: `docs(readme): name the hosts Charter needs to register from the index`.
- No model names, personal details or machine paths.

## Definition of Done

`git diff` shows `README.md` only, inside "Running locally"; T002 and T003 passed and are in `research/evidence.md`.
