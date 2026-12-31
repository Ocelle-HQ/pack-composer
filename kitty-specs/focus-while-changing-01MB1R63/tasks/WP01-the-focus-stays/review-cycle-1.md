---
affected_files: []
cycle_number: 1
mission_slug: focus-while-changing-01MB1R63
reproduction_command:
reviewed_at: '2026-12-29T21:16:32Z'
reviewer_agent: claude::reviewer-renata
wp_id: WP01
---

# Review of WP01: changes requested

## Must be fixed

### F1 (medium) - A space bar held across the answer sends the opposite change

`web-ui/src/app/ui/hold-focus.ts`, `space()`.

The space bar is refused only at a `keydown` that comes while the button is unavailable. A key that is held repeats its
`keydown`. The first repeat after the answer finds the button available, makes the browser arm it, and the release then
presses it. The button says the opposite by then.

Seen in Chromium: focus "Exclude", press Enter, hold the space bar with repeats while Charter is asked, let the answer in
and the activation be read again, one more repeat, release. Sent: `excludeArtifact`, `reactivateArtifact`. After a
refused "Select" the same change is sent a second time.

This is against FR-003 and the edge case of the spec: "the space bar that is pressed while Charter is asked and released
after the answer: it does nothing". The existing check sends one `keydown` only, so it does not notice.

Suggested: refuse the repeated `keydown` of the space bar as well. The first `keydown` still arms a button that is
available, so holding the space bar from the start still presses once (checked). Add the repeat to the unit test and to
the check in Chromium, red first.

## Should be fixed with it

### F2 (low) - With Shift both guards are passed by

`web-ui/src/app/ui/hold-focus.ts`, `web-ui/src/app/features/charter/organisms/effective-table.ts`.

`(keydown.enter)` and `(keydown.space)` match only without a modifier, but the browser presses a button with Shift too.
Shift and Enter held: `excludeArtifact`, `reactivateArtifact`. Shift and space pressed while Charter is asked and
released after the answer: the same. Suggested: listen to `(keydown)` and look at `event.key`. In a copy, one handler
that does this repaired F1 and F2, and the unit tests of both new files passed.

## Nits, no change required

- N1 (low): focus on "Dismiss" of an older notice is lost to the body when the next answer is of another kind, because
  the notice is replaced. Known limits of the plan do not name it. Repair it or name it.
- N2: no test notices when every later "Read again" locks the buttons once a change was made. The guard for a change
  during "Read again" only looks at a page on which nothing was changed yet.
- N3: `docs/architecture.md` says "Every other button is disabled meanwhile". "Read again", "Dismiss", "Load more" and the
  tabs are not. "Every other button that changes something" would be true.
- N4: the comment on `outdated` in `activation.state.ts` says "the answer that the last write was made from". It is what
  the page shows when the write is answered, which differs after a "Read again" in between. The behaviour is right.
