# Mission Specification: Automated accessibility checks for the explorer

**Mission Branch**: `claude/mission-15-axe-checks`
**Created**: 2026-12-28
**Status**: Implemented; the CI job has not run on GitHub yet
**Input**: Upstream issue #15, "Automated accessibility checks (axe) for the explorer"

## Intent Summary

`web-ui/AGENTS.md` says the interface must pass every axe check, but nothing runs axe. Earlier issues were found by
hand. This mission makes a browser check every explorer page in light and dark, against fixture data, on every change,
and repairs what the check finds today.

- **Actor**: a contributor who changes the interface; a person who relies on assistive technology benefits.
- **Trigger**: a pull request, or a local run before one.
- **Outcome**: an accessibility error on any page, in either theme, turns the check red and names the page and element.
- **Always true**: a page counts as checked only if its real content was on screen in the intended theme.

### Findings on current upstream `main` (8d72e3f)

A trial run over all nine pages and every tab, in both themes, found exactly two errors:

| Where | Error |
|---|---|
| Every page, both themes | The "Connection status" link hides its visible text from its accessible name (WCAG 2.5.3). |
| Pack, Activation, Register, light theme | Labels of unselected tabs have a contrast of 4.01:1; 4.5:1 is needed (WCAG 1.4.3). |

A third appeared during implementation, once the Presets and Tensions tabs had something to show: their headings skip
from level one to level three (axe `heading-order`), on Activation in both themes. The landing review found the same
skip in the message shown after a write.

## User Scenarios & Testing

### User Story 1 - A regression turns the check red (Priority: P1)

A contributor changes a page and introduces an accessibility error. The check fails and says where.

**Why this priority**: it is the issue's purpose.

**Independent Test**: run the check on the repaired interface (green), then put in a contrast error or remove a
control's name (red).

**Acceptance Scenarios**:

1. **Given** the repaired interface, **When** the check runs, **Then** all nine pages pass in light and in dark.
2. **Given** a text whose contrast is too low, **When** the check runs, **Then** it fails and names the element and rule.
3. **Given** a control without a name, **When** the check runs, **Then** it fails and names the element and rule.
4. **Given** a page that shows a loading, refused or unavailable state instead of its content, **When** the check runs,
   **Then** it fails before judging accessibility.

### User Story 2 - The check runs on every pull request (Priority: P1)

A maintainer sees the result next to the existing build and test results.

**Independent Test**: read the workflow; run the same commands from a clean install.

**Acceptance Scenarios**:

1. **Given** a pull request, **When** the workflow runs, **Then** a separate job runs the check with no more permissions
   than the workflow has today.

### User Story 3 - A contributor runs it locally (Priority: P2)

A contributor runs one documented command, without a running Charter.

**Acceptance Scenarios**:

1. **Given** an installed checkout and a browser, **When** the documented command runs, **Then** the result is the same
   as in the workflow.

### Edge Cases

- A tab's content is hidden until it is selected: each tab is selected and checked.
- axe cannot judge an element (for example, text over an image): the check fails instead of passing silently.
- Colours are still changing after a selection: the check waits until they have settled.
- A page or tab is added later and nobody adds it to the check: the check fails and names it.
- A control is still disabled when the page looks ready (axe skips disabled controls): the check waits for it.
- Another program already uses the check's port: the run fails instead of checking the wrong application.

## Requirements

### Functional Requirements

| ID | Title | User Story | Priority | Status | Delivery | No-op passable? |
|----|-------|------------|----------|--------|----------|-----------------|
| FR-001 | Check every page | As a contributor, I want Connection, Offering, Pack, Artefact, Activations, Activation, Register, New activation and Effective artefact checked with every default axe rule, each tab included and folded details opened, so that no page can regress unseen. | High | Met | [build] | no |
| FR-002 | Both themes | As a person using either theme, I want each page checked in light and in dark, with the theme the application applied (not only the one asked for) confirmed first, so that a colour error in one theme is found. | High | Met | [build] | no |
| FR-003 | Real content only | As a maintainer, I want each page and tab to show data from its own answer, its expected controls enabled, and no loading, refused, unavailable, empty or re-reading state, before it is judged, so that a loading or error screen cannot pass. A fixed heading does not count. | High | Met | [build] | no |
| FR-004 | Proven to fail | As a maintainer, I want the check itself to show, through the same steps as the real pages, in each theme and inside a tab that is not open at first, that a contrast error and a missing name are reported, and that a refused page is not accepted as ready, so that a check that finds nothing is not mistaken for a clean page. | High | Met | [build] | no |
| FR-005 | Undecided is not a pass | As a maintainer, I want the check to fail when axe cannot decide, so that a gap in the evidence is visible. | Medium | Met | [build] | no |
| FR-006 | New pages are covered | As a maintainer, I want the check to fail when a page of the explorer, or a tab on a page, has no entry in it, so that coverage cannot fall behind. | Medium | Met | [build] | no |
| FR-007 | Status link name | As a screen reader or voice user, I want the connection status link's name to contain the status it shows, so that I hear the status and can address the link by what I see. | High | Met | [build] | no |
| FR-008 | Tab label contrast | As a person with low vision, I want unselected tab labels to have a contrast of at least 4.5:1 in light mode, so that I can read them. | High | Met | [build] | no |
| FR-008a | Heading levels | As a screen reader user, I want the headings in the Presets and Tensions tabs, and the one shown after a write, to follow the page's own without a gap, so that I can move by heading. | Medium | Met | [build] | no |
| FR-009 | Runs on pull requests | As a maintainer, I want the check to run as its own job in the existing workflow, so that a regression is visible before landing. | High | Met | [build] | no |
| FR-010 | Runs locally | As a contributor, I want one documented command that runs the check without a Charter, so that I can find errors before I push. | Medium | Met | [build] | no |
| FR-011 | Unit tests stay separate | As a contributor, I want the unit-test run to leave the browser checks out, so that it stays green and quick. | High | Met | [ratchet] | yes: paired with FR-001, which adds browser checks to the same project; the runner's own list of tests must not name them |

### Non-Functional Requirements

| ID | Title | Requirement | Category | Priority | Status |
|----|-------|-------------|----------|----------|--------|
| NFR-001 | Run time | The whole check, including starting the application, finishes within 90 seconds on a four-core machine. | Performance | Medium | Met |
| NFR-002 | Production size | The production build stays inside its present budgets with no new warning, and its initial size grows by less than 1 kB. | Performance | High | Met |
| NFR-003 | Repeatable | Three runs in a row give the same result, with no retries configured. | Reliability | High | Met |

### Constraints

| ID | Title | Constraint | Category | Priority | Status |
|----|-------|------------|----------|----------|--------|
| C-001 | No weakening | No rule is disabled and no element is excluded from the check. | Quality | High | Met |
| C-002 | Fixtures stay out of production | The production output does not contain the fixture adapter. | Technical | High | Met |
| C-003 | Small repairs | Only the errors found (status link name, tab contrast, heading levels) are repaired in the application; nothing is reformatted; `index-table` and `problem-view` are not touched. | Technical | High | Met |
| C-004 | Visible change needs a yes | The tab label colour changes only as the operator decides. | Business | High | Met |
| C-005 | Dependencies | Only `axe-core` and `@playwright/test`, with what they bring, are added, as development dependencies. The `@open-kitty/design` lockfile entry does not change and a clean install works. | Technical | High | Met |
| C-006 | Permissions | The workflow's permissions do not change. | Security | High | Met |
| C-007 | Portable | No machine-local path, personal detail or company name is committed. | Business | High | Met |

## Success Criteria

- **SC-001**: 9 of 9 pages are checked in 2 of 2 themes with 0 errors and 0 undecided results. — [build] · no-op passable: no
- **SC-002**: Each of the two seeded errors (contrast, missing name) turns the check red in both themes, and a refused page does too. — [build] · no-op passable: no
- **SC-003**: The existing 77 unit tests and 20 host tests still pass, with two unit tests added. — [ratchet] · no-op passable: yes, paired with SC-001
- **SC-004**: The errors found are reported by the check before their repair and not after. — [build] · no-op passable: no

## Assumptions

- Every listed page reaches its ready state with the fixture answers. Presets, references and tensions were empty
  in the default answers; the fixture adapter now answers them with content.
- One browser engine is enough: the rules judge the document and computed colours, not engine differences.

## Out of scope

- The states other than ready (loading, empty, refused, unavailable), open dialogs and menus, and the results of
  writes other than one successful change to an activation.
- Keyboard and screen reader walkthroughs, which axe cannot judge.
- The neutral fallback theme, which is not shipped as the default.
- Rules axe leaves off by default (such as target size), and the Register form's git and
  filesystem sources. Its upload form is checked empty and its https form filled.
