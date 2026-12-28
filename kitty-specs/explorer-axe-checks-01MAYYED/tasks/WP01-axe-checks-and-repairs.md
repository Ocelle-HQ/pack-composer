---
work_package_id: WP01
title: The check and the repairs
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
- FR-011
- NFR-001
- NFR-002
- NFR-003
- C-001
- C-002
- C-003
- C-004
- C-005
- C-007
- FR-008a
planning_base_branch: claude/mission-15-axe-checks
merge_target_branch: claude/mission-15-axe-checks
branch_strategy: Planning artifacts for this mission were generated on claude/mission-15-axe-checks. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into claude/mission-15-axe-checks unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
- T003
- T004
- T005
- T006
phase: Phase 1
history: []
agent_profile: frontend-freddy
authoritative_surface: web-ui/e2e/
create_intent:
- web-ui/e2e/accessibility.spec.ts
- web-ui/playwright.config.ts
- web-ui/tsconfig.e2e.json
- web-ui/src/main.fixture.ts
- web-ui/src/app/features/charter/organisms/governance-reports.spec.ts
execution_mode: code_change
owned_files:
- web-ui/e2e/accessibility.spec.ts
- web-ui/playwright.config.ts
- web-ui/tsconfig.e2e.json
- web-ui/tsconfig.json
- web-ui/src/main.fixture.ts
- web-ui/angular.json
- web-ui/package.json
- web-ui/package-lock.json
- web-ui/.gitignore
- web-ui/src/app/layout/app-shell.ts
- web-ui/src/app/features/charter/organisms/preset-apply.ts
- web-ui/src/app/features/charter/organisms/governance-reports.ts
- web-ui/src/app/features/charter/organisms/governance-reports.spec.ts
- web-ui/libs/ui/tabs/src/lib/hlm-tabs-trigger.ts
role: implementer
tags: []
task_type: implement
tracker_refs: []
---

# Work Package Prompt: WP01 – The check and the repairs

## ⚡ Do This First: Load Agent Profile

Use the `/spk-charter-profile-load` skill to load the profile in the frontmatter, and follow it before you read on.

- **Profile**: `frontend-freddy`
- **Role**: `implementer`
- **Agent/tool**: `claude`

## Objective

`npm run test:a11y` in `web-ui` opens all nine pages and every tab of the real application with fixture answers, in
light and dark, confirms the real content and theme, and fails on any axe violation or undecided result. The two errors
it finds today are repaired.

Read `spec.md`, `plan.md` and `research.md` in this mission's folder, then `web-ui/AGENTS.md` and `AGENT.md`.

## Rules

- Do not disable a rule, exclude an element, add a retry or a fixed wait, or skip a test.
- Keep edits to existing files as small as possible. Do not reformat. Do not touch `index-table` or `problem-view`.
- Do not run `playwright install`; the matching browser is already here. Commit no machine-local path.
- Comments say why, in plain words. No tool or model names in commits.

## Branch Strategy

Planning happened on `claude/mission-15-axe-checks`; the finished work merges back there. Work in the workspace the
implement command names.

## Subtasks

### T001 – Dependencies

In `web-ui`: `npm install -D @playwright/test@^1.63.0 axe-core@^4.14.1 --prefer-offline --no-audit --no-fund`, then check
that 1.63.0 was resolved (a newer one does not match the browser here; if so, install `@playwright/test@1.63.0` and put
the caret back by hand in both files). Not `@axe-core/playwright`: it adds a second `playwright-core`.

The lockfile diff may hold only the root entries and `@playwright/test`, `axe-core`, `playwright`, `playwright-core`
(npm also nests an optional `fsevents` for macOS if needed). The `@open-kitty/design` entry must be byte-identical.

### T002 – The fixture application

`web-ui/src/main.fixture.ts`: bootstrap `App` with
`mergeApplicationConfig(appConfig, { providers: [{ provide: CharterPort, useFactory: … }] })`. Do not copy the provider
list. The factory returns a `FixtureCharterPort` with overrides, because these three are empty by default and an empty
panel checks nothing:

- `packPresets`: one preset with a description, `activatedDirectives` with one `mustHave: true` and one `false` member;
- `artifactReferences`: one reference with a `holdingPack` and one without;
- `tensions`: one tension and one finding.

`ok` comes from `data-access/result`. The class comment says what the file is for and that production never imports it.

`web-ui/angular.json`: build configuration `fixture` with `browser: "src/main.fixture.ts"`, `outputPath: "dist/fixture"`
(the host serves `dist/web-ui`; a fixture build must never land there), and the development settings `optimization:
false`, `extractLicenses: false`, `sourceMap: true`. Serve configuration `fixture` with `buildTarget:
"web-ui:build:fixture"`. Edit by hand; keep the file's format.

### T003 – Configuration

`web-ui/playwright.config.ts`:

- `testDir: 'e2e'`, `fullyParallel: true`, `forbidOnly: true`, `reporter: 'list'`, no retries;
- projects `light` and `dark`, each `devices['Desktop Chrome']` with that `colorScheme`;
- `webServer`: `npm start -- --configuration fixture --port 4320`, `reuseExistingServer: false`, with a comment that
  another application on the port must fail the run;
- `baseURL` built from the same port constant.

`web-ui/tsconfig.e2e.json` extends `./tsconfig.json`, includes `playwright.config.ts` and `e2e/**/*.ts`, `noEmit`,
`types: []` if that is enough. Add it to the references in `tsconfig.json` in the existing style; if a reference and
`noEmit` do not go together, leave the reference out and say so.

`package.json` script: `"test:a11y": "tsc -p tsconfig.e2e.json && playwright test"`. `.gitignore`: `/test-results`.

### T004 – The checks (write them before the repairs)

`web-ui/e2e/accessibility.spec.ts`, one file. Shape:

- `PAGES`: a record keyed by the route's `path` in `CHARTER_ROUTES`
  (`import { CHARTER_ROUTES } from '../src/app/features/charter/charter.routes'` works; it has only lazy imports). Each
  entry: `url`, level-one heading, page-level `ready` locators, and optionally `tabs` (tab name to its own `ready`
  locators, in order, with an optional step to take first, such as ticking a pack). The page-level ones are checked
  again with every tab.
- A test compares the keys with the routes' paths, both ways.
- One test per page: go to it; check the final address and heading; compare the tab names on screen with the expected
  ones, **expecting none where none are listed**; then for each tab select it, check it is selected, and `expectReady`
  and `scan`; without tabs, once.
- Tab locators look inside the selected tab panel only: closed panels stay in the document, and text there matches too.
  Use exact text. No `.first()`: an ambiguous locator must fail.
- `expectReady(page, locators)`: the theme is applied (`html` has `data-theme` equal to the project's name, and the
  `dark` class only in dark); each locator is visible **and enabled**; no visible `app-loading-indicator`,
  `app-empty-state`, `app-problem-view`, `app-error-state` or "Reading Charter again" text.
- `scan(page)`: open every `details`; wait until no finite animation or transition is
  running (`document.getAnimations()`, asked again after each wait, since one can replace another; skip those whose
  computed `endTime` is `Infinity`, such as a spinner, which would hang; a cancelled one must not reject the wait); run axe with its defaults;
  return violations and undecided results as short readable lines, `rule: element — why`, so `expect(...).toEqual([])`
  prints them.
- axe: `page.evaluate` with a string that is `axe.source` followed by `axe.run(document)`, typed as `AxeResults`. A
  function that mentions the imported `axe` breaks, because it is renamed when compiled.
- Every page test blocks `/api/charter/**` and `/host/**`: fixtures answer everything, and a live host must not.

`ready` locators must be data from that section's own answer, never a heading or a fixed text, plus a control that is
disabled until the page has all it needs:

| Path | Address | Ready |
|---|---|---|
| (empty) | `/` | the Charter address; the service version |
| `packs` | `/packs` | links `foundation` and `python` in the table |
| `packs/:packId` | `/packs/foundation` | the revision `sha256:p`; Artefacts: link `DIRECTIVE_001`; Presets: the preset's id; Document: "A pack." |
| `packs/:packId/:kind/:artifactId` | `/packs/foundation/directive/DIRECTIVE_001` | "Keep boundaries."; a reference |
| `activations` | `/activations` | link `my-project` |
| `activations/new` | `/activations/new` | the `foundation` checkbox; tick it, then button "Create activation" |
| `activations/:activationId` | `/activations/my-project` | the fingerprint; Effective: button "Unselect directive DIRECTIVE_001"; Packs: link `foundation` and the `python` checkbox, tick it, then button "Save packs"; Presets: the button that applies the preset; Tensions: the tension; Skipped: "x" (exact); Document: a value from the stored document |
| `activations/:activationId/:kind/:artifactId` | `/activations/my-project/directive/DIRECTIVE_001` | "Keep boundaries." and the fingerprint |
| `register` | `/register` | From Open Packs: button "Register rust"; A pack of your own: the "Pack id" field |

A directive's body comes from `packArtifact`, not `effectiveBody`, so no override is needed there. The Register form's
buttons need a complete form; they are out of scope, and their two button styles are judged on other pages.

Controls, in the same file and through the same `expectReady` and `scan`:

- On `/packs/foundation`, select Presets, wait until ready, put a low-contrast text and a button without a name into the
  open panel, and expect `scan` to report `color-contrast` and `button-name` for exactly those elements. The colours must
  fail in both themes.
- `/activations/my-project/directive/NOT_HELD` is refused by the fixture: expect `expectReady` to reject. First wait
  until the refusal is on screen. Pass a locator that is visible there (the breadcrumb), so only the refused state can be
  the reason, and check that the error names `app-problem-view`. Use a short timeout for that call.

Run it before T005 and keep the output: red for exactly `label-content-name-mismatch` on the status link everywhere and
`color-contrast` on unselected tabs in light. Anything else is a new finding: report it, do not hide it.

### T005 – Repairs

- `app-shell.ts`: the status link's fixed `aria-label="Connection status"` hides the visible text. Bind it so the name
  is `Connection status: ` followed by `statusLabel()`. Nothing visible changes.
- `hlm-tabs-trigger.ts`: one class. The operator chose the colour; the coordinating session names it in the hand-over.
  If it does not, stop after everything else and say so.

Then the whole run is green.

### T006 – Proof

Record in the hand-over, with output:

1. Three runs in a row, all green, with wall-clock time.
2. Temporary faults in the application, each red and then undone: a low-contrast class on an Offering text; the
   `aria-label` removed from the theme button; an extra route in `CHARTER_ROUTES`; an extra tab on Register.
3. `npm run build`: no budget warning, initial size against 669.98 kB; `grep -r` in `dist/web-ui` for
   `registration-index-v0.4.0` and `FixtureCharterPort` finds nothing, and the first does match in a
   `--configuration fixture` build.
4. `npx ng test --list-tests` names nothing under `e2e/`; `npm test -- --watch=false` passes all 77.
5. A clean `npm ci --prefer-offline --no-audit --no-fund` works.

## Definition of Done

- All of T001 to T006, tests and code in the same commit, a clean `git status`.

## Reviewer guidance

- Could any page pass while it shows something else? Break one `ready` locator and one route to see.
- Is `scan` the same function for pages and for the seeded faults?
- Is the lockfile diff only the additions?
