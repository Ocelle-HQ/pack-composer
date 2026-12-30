---
affected_files: []
cycle_number: 1
mission_slug: explorer-axe-checks-01MAYYED
reproduction_command:
reviewed_at: '2026-12-28T19:25:45Z'
reviewer_agent: claude::reviewer-renata
wp_id: WP02
---

**Review of WP02 at 3ecc4c6: the CI job is right and needs no change. One documentation fix is needed before approval.**

1. **`web-ui/README.md:14-15` repeats a pinned version that will go stale (required).** The text says the pin in `package.json` is 11.16.0 and that "older ones" ignore the allowed-scripts list. It is true today, but the first change of `packageManager` makes both halves false. 11.16.0 is the first npm 11 release that reads `allowScripts` (11.15.0 has no trace of it), so state that lasting fact instead, for example: "Install with npm 11.16.0 or newer; older versions ignore `allowScripts` in `package.json`, the list of install scripts that may run."
2. **`web-ui/README.md:14` says the browser is installed "once" (small, same paragraph).** Each Playwright version needs its own browser build, so a Playwright update needs the command again. For example: "Run `npx playwright install chromium` before the first `npm run test:a11y`, and again after a Playwright update."

Checked and in order: only the `accessibility` job was added; permissions, triggers and other jobs are unchanged; the token is on the Install step only; the install flags exist in the locked version; the check passes (24 of 24) from a clean install with `CI` set and no build, and a subset passes with only the headless shell available.

Anti-pattern checklist: 1 N/A, 2 N/A, 3 N/A, 4 PASS (FR-009 and FR-010 by running the job's commands, except the browser download), 5 PASS, 6 PASS, 7 PASS (no file shared with WP01), 8 N/A.
