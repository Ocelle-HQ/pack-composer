# Implementation Plan: Automated accessibility checks for the explorer

**Branch**: `claude/mission-15-axe-checks` | **Date**: 2026-12-28 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/explorer-axe-checks-01MAYYED/spec.md`

## Summary

A second bootstrap file starts the real application with the fixture adapter. Playwright serves it, opens each page and
tab in light and dark, confirms the real content and theme, and runs axe on it. The errors this finds are
repaired. A new CI job runs the same command.

```mermaid
flowchart LR
    R[CHARTER_ROUTES] -->|must equal| L[page list in e2e]
    F[main.fixture.ts<br/>appConfig + FixtureCharterPort] --> S[ng serve, fixture configuration]
    S --> P[Playwright: light, dark]
    L --> P
    P --> Q{data shown, controls enabled,<br/>theme applied, settled?}
    Q -->|no| X[red]
    Q -->|yes| A[axe, default rules]
    A -->|violation or undecided| X
    A -->|nothing| G[green]
```

## Technical Context

**Language/Version**: TypeScript 6.0, Angular 22.1, Node 22
**Primary Dependencies**: new development dependencies `@playwright/test` ^1.63.0 and `axe-core` ^4.14.1
**Storage**: N/A
**Testing**: Playwright browser checks (new); Vitest through `ng test` (unchanged)
**Target Platform**: Chromium, on a developer's machine and on ubuntu-latest
**Project Type**: web (one Angular application in `web-ui/`)
**Performance Goals**: whole check under 90 seconds
**Constraints**: no fixture code in production output; no rule disabled; workflow permissions unchanged
**Scale/Scope**: 9 pages, 11 tabs on three of them, 2 themes

## Charter Check

When this was planned, the project charter named no rules of its own; the binding ones were `AGENT.md` (no local paths,
platform neutral), `web-ui/AGENTS.md` (strict types, AA minimums) and `docs/architecture.md` (`testing/` is the fixture
adapter's place, "for tests and for work without a running Charter").

The approved project charter (PC-001 to PC-015) came at the end. The finished change was checked against it: no conflict.
The rules it touches most are PC-006 (layers), PC-007 (accessibility, no rule switched off), PC-009 (tests shown to
fail) and PC-014 (the operator chose the tab colour).

## Structure Decision

| File | Change |
|---|---|
| `web-ui/src/main.fixture.ts` | New. `mergeApplicationConfig(appConfig, …)` provides `CharterPort` as a `FixtureCharterPort`. No second provider list. |
| `web-ui/src/app/features/charter/testing/fixture-charter-port.ts` | Presets, references, tensions, a mission type and a finished registration are answered with content; excluding a locked artefact and creating under a held id are refused. |
| `web-ui/angular.json` | New `fixture` build configuration (`browser`, own `outputPath` so it can never land where the host serves from) and serve configuration. |
| `web-ui/playwright.config.ts` | New. Two projects by colour scheme; own port; an existing server is never reused; no retries. |
| `web-ui/e2e/accessibility.spec.ts` | New. Page list, readiness, scan, controls. |
| `web-ui/tsconfig.e2e.json`, `web-ui/tsconfig.json` | New project for the browser checks, type-checked by the command. |
| `web-ui/package.json`, `package-lock.json` | Two development dependencies; script `test:a11y`; the `less` install script, which installs browsers, is denied. |
| `web-ui/.gitignore` | `/test-results`. |
| `web-ui/src/app/layout/app-shell.ts` | The status link's name includes the status. |
| `web-ui/libs/ui/tabs/src/lib/hlm-tabs-trigger.ts` | One colour class, as the operator decided. |
| `preset-apply.ts`, `governance-reports.ts`, `write-outcome.ts` in `organisms/` | Four headings from level three to two; `governance-reports.spec.ts` guards two of them. |
| `organisms/problem-view.ts` | A refusal's heading is at level two and its labels at level three, wherever it is shown. |
| `pack.page.ts`, `artifact.page.ts`, `effective-artifact.page.ts` in `pages/` | A visually hidden level-one heading while the content is not there; `detail-headings.spec.ts` guards it. |
| `web-ui/src/app/app.routes.spec.ts` | New. The top level holds only the shell and the redirect. |
| `.github/workflows/ci.yml` | New job. |
| `README.md`, `web-ui/README.md`, `docs/architecture.md` | The command, and what may import `testing/`. |

## Decisions

See [research.md](research.md) for the reasons and the squad findings with their dispositions.

## Implementation Concern Map

### IC-01 — The check and the repairs

- **Purpose**: find accessibility errors on every page, and leave none.
- **Relevant requirements**: FR-001 to FR-008, FR-011
- **Affected surfaces**: `web-ui/` except the READMEs
- **Sequencing/depends-on**: none
- **Risks**: judging colours during a transition; a page that only looks ready.

### IC-02 — Running it everywhere

- **Purpose**: the check runs on every pull request and is documented.
- **Relevant requirements**: FR-009, FR-010
- **Affected surfaces**: `.github/workflows/ci.yml`, READMEs, `docs/architecture.md`
- **Sequencing/depends-on**: IC-01
- **Risks**: the job cannot be run before a pull request exists; its commands can.
