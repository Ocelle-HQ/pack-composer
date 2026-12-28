# Research

## Decisions

| Decision | Rationale | Alternatives |
|---|---|---|
| Inject `axe-core` directly | `@axe-core/playwright` has an open peer range on `playwright-core`; installing it added a second, newer copy (1.66.1) | The wrapper |
| Start the real app with `mergeApplicationConfig` | One provider list; the later provider wins | Copying `app.config.ts` (drifts); `fileReplacements` (implicit); network mocks (a second fixture set); a runtime switch (fixtures in production) |
| `ng serve` on its own port, never reused | Handles deep links; a clash fails instead of checking another application | A static server of our own |
| Page list compared with `CHARTER_ROUTES` | The routes are the authority; a new page fails the check until listed | A count |
| Undecided results fail | No page has any today; a silent gap would be a false pass | Report only |
| No unit-runner setting | The runner searches below `src/` only (`findTests` in the builder). `e2e/` is outside it. An `exclude` would do nothing. Proven with `ng test --list-tests` | `exclude: ["e2e/**"]` |

## Dependency checks

| Control | `@playwright/test` 1.63.0 (brings `playwright`, `playwright-core`; same version) | `axe-core` 4.14.1 |
|---|---|---|
| Registry | registry.npmjs.org, integrity in the lockfile | same |
| Published | 2026-09-04 | 2026-11-16 |
| Install scripts | none | none |
| Known advisories | none (`npm audit`) | none (`npm audit`) |
| Licence | Apache-2.0 | MPL-2.0; development only, not shipped |

## Squad after the spec (two lenses: reviewer, architect)

| Finding | Disposition |
|---|---|
| Presets, references and tensions are empty with the default fixtures | accepted: filled, first through overrides, since the landing review as the adapter's defaults |
| A heading or route parameter could pass as ready content | accepted: FR-003 |
| Disabled controls are skipped by axe's contrast rule | accepted: FR-003, enabled controls are part of ready |
| Seeded errors on a blank page prove only the scanner | accepted: FR-004, same steps, a tab not open at first, both themes, plus a refused page |
| `agent_profile/generic-agent` has no body | accepted: the directive route, with its body text |
| Theme could be the one asked for, not applied | accepted: FR-002; class and `data-theme` confirmed |
| Page list and tabs could fall behind; a wrong address redirects to Connection | accepted: FR-006; each page's own data and final address confirmed |
| Default rules leave out target size; closed details and unchosen forms are not judged | changed: details are opened; the rest is stated as out of scope |
| `exclude` in the unit runner does nothing | accepted: FR-011 is a ratchet |
| A second provider list would drift | accepted: `mergeApplicationConfig` |
| A fixture build would land where the host serves from | accepted: own `outputPath` |
| Nothing guards C-002 in CI | deferred_with_rationale: proven once on the output in this mission. A text search in CI would go stale silently when the fixtures change; an import in `main.ts` is visible in review |
| Browser checks are not type-checked | accepted: `tsconfig.e2e.json` |
| The development proxy could reach a live host | accepted: the check blocks those addresses |
| A page added outside `CHARTER_ROUTES` escapes the guard | deferred_with_rationale: the shell has one child, the Charter feature; a second feature would bring its own list |

## Squad after the tasks (two lenses: reviewer, implementer)

| Finding | Disposition |
|---|---|
| A page without listed tabs never fails when tabs are added | accepted: WP01 expects none there, and proves it |
| The refused-page control could pass because a locator is missing | accepted: a locator present on the refused page, and the error must name the refusal |
| Pack and Activation need page-level data as well as tabs | accepted |
| "Create activation" and "Save packs" are disabled until a pack is chosen, so axe skips them | accepted: a pack is ticked. Register's form buttons: added at the landing review |
| Text in closed panels makes locators ambiguous | accepted: look in the selected panel, exact text, no `.first()` |
| The `effectiveBody` override would never show for a directive | accepted: removed |
| The tab colour is undecided | accepted: resolved before WP01 starts |
| Waiting for every animation hangs on an endless one, and one can replace another | accepted: finite ones only, asked again |
| Provider override, own output path, type-check project, string evaluation and address blocking | tried in a disposable copy; all work |

## Found during implementation

- Filled fixtures showed `heading-order` errors in `preset-apply.ts` and `governance-reports.ts`. Repaired by changing three
  headings from level three to two; their classes set the size, so nothing looks different. In the issue's scope: the page
  is on its list, and the alternative was to hide the finding by emptying the fixtures.
- Unselected tab labels in light mode after the repair: 5.44:1 in the shipped theme, 7.28:1 in the neutral fallback.

## Landing review (final diff)

Two independent lenses, correctness and design; no blocking defect.

| Finding | Outcome |
|---|---|
| Fixture answers sat in the bootstrap file, a second source | Folded: defaults of `FixtureCharterPort` |
| Checks hard-coded fixture values | Folded: they read `FIXTURES` |
| Heading level skipped after a successful write | Folded: `h2`, with a browser test that was red first |
| "A pack of your own" judged only as the empty form | Folded: the filled form has a test of its own |
| A missing route or tab gives a bare diff | Folded: the message says to list it |
| Docs claim more than is checked; `allowScripts` wording | Folded |
| The check's limits were then written in three places | Folded: only in `docs/architecture.md` |
| Commit subjects differ from older history | Kept: conventional subjects, as the mission process asks |
| A refusal has no heading level that fits everywhere (`ProblemView`: `h3` after the page's `h1`; a refused page has no `h1`) | Deferred: `ProblemView` is shared by six places at different levels, so its interface and every caller would change |
| Theme menu content lies outside landmarks; the delete dialog needs a look by a person | Deferred: overlay behaviour of the component library, not a page or tab |

### Evidence

- With the repairs undone on the final product files: 24 of 28 browser tests fail, in both themes (status link name,
  tab contrast in light, heading order on three elements; two unit tests fail as well). The four that pass do not
  scan a page: the route list and the refused page, in each theme.
- With them: 28 of 28 browser tests, 79 unit tests, 20 host tests; production build 670.00 kB, no warning, no fixture
  strings.
- The pull request branch has the same tree as the mission branch: three product commits, each checked alone from a
  clean install, then the Spec Kitty project files, then this record.
- Trial merge with the branch for #18: no conflict in the product files; its unit tests and all browser tests pass.
- Not verified: the CI job on GitHub.
