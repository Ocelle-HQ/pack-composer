# Implementation Plan: Work with Charter 0.3.0

**Branch**: `claude/mission-charter-0-3-0` | **Date**: 2026-12-31 | **Spec**: [spec.md](spec.md)

## Summary

The product commits of `charter-0-2-0` are made anew on `main`, in their order, and carry 0.3.0 as the version. Their tests are joined where two hold the same guarantee. The documentation, the stand-in and README are brought to what 0.3.0 answers.

## Technical Context

**Language/Version**: TypeScript, Angular 22; Node 22 for the host
**Testing**: Vitest through `ng test`, Node's test runner for the host, Playwright with axe
**Target Platform**: a browser on the machine that runs the host
**Project Type**: web
**Constraints**: no new dependency, no version switch

## Charter Check

- Charter owns the facts: the adapter follows its answers, no kind or version is named (C-001).
- Test first: each test for a fault is shown red on the code before its repair.
- No interfaces: the port keeps its shape. No `contracts/` and no `data-model.md`.

## Project Structure

```
docs/architecture.md
README.md
host/src/config.mjs
web-ui/e2e/accessibility.spec.ts
web-ui/src/app/features/charter/{data-access,organisms,pages,state,testing}/
```

## Decisions

1. **Commits**: the standing, the links, completeness, the version, the lifecycle, README. Each has its tests.
2. **The version stands in one place.** The stand-in and the tests take `PINNED_CONTRACT_VERSION`, so the next release changes one line and the documentation.
3. **The stand-in answers a mission type's standing at `effectiveArtifact`**, as 0.3.0 does. The page's own spec keeps rc.10's answer, which has none.
4. **The e2e check of the connection page looks beside the term "Service"**, because one number now stands there three times. That part of `15-axe-checks.patch` goes with the version, the stand-in's lifecycle with the lifecycle.
5. **`graph-view.patch` is left out**: the branch of the relations takes it.

## Tests that are joined

| Where | Before | After |
|---|---|---|
| The standing, over HTTP | 9 | 7: a refusal by `/meta` that ends it is one test, and the encoded names are held by the test of the second address |
| The body | 18 | 10: one test for each guarantee instead of one for each kind or word |
| The page of an item | 6 | 3: what the adapter's spec holds is not held again, and the stand-in is not tested |
| The list | 1 | 0: the test of the anti-pattern holds it |

## Implementation Concern Map

### IC-01 - The repair on the new main

- **Purpose**: every readable item is a link and has a page.
- **Relevant requirements**: FR-001, FR-002, FR-003, FR-005
- **Affected surfaces**: `data-access/`, `organisms/`, `pages/`, `testing/`
- **Sequencing/depends-on**: none
- **Risks**: a guarantee lost when tests are joined; each joined test is shown to fail under the breaks its parts had.

### IC-02 - What is said about Charter

- **Purpose**: the version, README, the documentation and the comments are true for 0.3.0.
- **Relevant requirements**: FR-004, FR-006, FR-007
- **Affected surfaces**: `README.md`, `docs/architecture.md`, `host/src/config.mjs`, comments
- **Sequencing/depends-on**: IC-01
- **Risks**: README is rewritten by an open branch too (`claude/8-parent-packs`); the change stays small.
