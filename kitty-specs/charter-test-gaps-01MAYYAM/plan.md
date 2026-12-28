# Implementation Plan: Charter test gaps

**Branch**: `claude/mission-16-test-gaps` | **Date**: 2026-12-28 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/charter-test-gaps-01MAYYAM/spec.md`

## Summary

Add seven spec files for the Charter behaviours the issue lists and rewrite the Markdown spec to check behaviour and safety. The product does not change. Each test is proved by breaking the behaviour it covers, seeing it fail for that reason, and restoring.

## Technical Context

**Language/Version**: TypeScript 6.0, Angular 22.1
**Primary Dependencies**: none added; RxJS 7.8, marked 18, DOMPurify 3.4 are already in use
**Storage**: N/A
**Testing**: Vitest 4 through `ng test`, jsdom, Angular `TestBed`; host tests on `node --test`
**Target Platform**: browser UI, tests on Node 22
**Project Type**: web
**Performance Goals**: the web UI suite stays under 15 seconds on 4 cores (about 8 seconds today)
**Constraints**: test files only; no real-time waits; the shared fixture adapter is not edited
**Scale/Scope**: 7 new spec files, 1 rewritten

## Charter Check

- Repository rules (`AGENT.md`, `web-ui/AGENTS.md`, `docs/architecture.md`): kept. No personal or machine-local data; strict types, no `any`.
- Tests as scaffold (041) and black-box tests (036): tests drive inputs, DOM and the port, and check what comes out.
- Mutation testing: every test has a recorded mutation.
- No new dependency, so no supply-chain check applies.

No violations.

## Project Structure

### Documentation (this mission)

```
kitty-specs/charter-test-gaps-01MAYYAM/
├── spec.md, plan.md, research.md, tasks.md
├── quickstart.md        # how to run the tests and repeat a mutation
└── traces/              # approach, design decisions, tooling friction
```

No interface changes, so there is no `contracts/` and no `data-model.md`.

### Source Code (repository root)

```
web-ui/src/app/
├── features/charter/
│   ├── state/paged-list.spec.ts                 # new: FR-001..003
│   ├── state/registration-following.spec.ts     # new: FR-008
│   ├── organisms/pack-chooser.spec.ts           # new: FR-004, FR-005
│   ├── organisms/registration-form.spec.ts      # new: FR-006, FR-007
│   ├── pages/load-more.spec.ts                  # new: FR-003 on the pages
│   ├── pages/new-activation.page.spec.ts        # new: FR-009
│   └── pages/activation.page.spec.ts          # new: FR-010
└── ui/markdown-content.spec.ts                  # rewritten: FR-011, FR-012
```

**Structure Decision**: each spec sits beside what it tests, as the existing ones do. New files keep clear of the sibling mission, which edits `registration.spec.ts`.

## Implementation Concern Map

### IC-01 — Charter behaviour

- **Purpose**: protect paging, pack choice, the registration form, following, create and delete.
- **Relevant requirements**: FR-001 to FR-010
- **Affected surfaces**: the seven new spec files
- **Sequencing/depends-on**: none
- **Risks**: a test that passes for the wrong reason (`research.md` lists the traps); touching what the sibling mission changes.

### IC-02 — Markdown behaviour and safety

- **Purpose**: replace styling names with structure, text and safety checks, losing no coverage.
- **Relevant requirements**: FR-011, FR-012
- **Affected surfaces**: `ui/markdown-content.spec.ts`
- **Sequencing/depends-on**: none
- **Risks**: lost coverage, met by the assertion map (NFR-003); pinning behaviour the requirements do not name.
