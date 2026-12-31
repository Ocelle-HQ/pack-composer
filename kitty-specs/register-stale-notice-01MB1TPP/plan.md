# Implementation Plan: Register's notice stops asking for what is done

**Branch**: `claude/mission-register-stale-notice` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)

## Summary

The state says how the reading after a 412 stands: not read, being read, or read. The notice shows one of three wordings, and its button only while there is something to ask for. When the button goes, focus lost with it moves to the heading of the registration. No request is added, and no port or host code changes.

## Technical Context

**Language/Version**: TypeScript, Angular 22 (web UI)
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: `ng test` (Vitest); each behaviour shown red first; the built page in Chromium with axe
**Target Platform**: Current browsers, served by the loopback host
**Project Type**: web
**Performance Goals**: No extra request
**Constraints**: `docs/architecture.md`; small enough to merge easily with pull request 40
**Scale/Scope**: One notice

## Charter Check

- PC-002: Charter's refusal stays below the notice, as it came. The notice is the page's own word about the page.
- PC-003: a failed reading is still said, with its button. The notice says that the page has read, not that it shows all Charter holds: the offering can leave a pack unnamed.
- PC-004: nothing is sent again. The next registration names the revision read after the refusal, as before.
- PC-007: focus is kept, and the notice is an alert in each wording.
- PC-015: derived from two facts the state has already; no new thing to keep in step.

## Project Structure

```
docs/architecture.md                                   # what the notice asks for, and where focus goes
web-ui/src/app/features/charter/
├── state/registration.state.ts                        # how the reading after a 412 stands
├── organisms/registration-status.ts                   # three wordings; the button only when unread
└── pages/
    ├── registration.page.ts                           # passes it on; focus after the notice's button
    └── registration.spec.ts
```

**Structure Decision**: Existing files only.

## Design

### When is it read again?

`stale` stays on the registration in hand: it says that Charter refused with 412, and that stays true. What changes is how the reading stands. It can be derived, because the page starts a reading in the same step in which it shows a 412, and sends nothing while it reads. So whatever is held once that reading is done was read after the refusal.

| What the state has | Word | The notice |
|---|---|---|
| nothing held is known, or the pack in hand is held without a revision that could be read: when `preconditionFor` gives nothing to name | `unread` | asks, with the button; also while the person's own request to read is under way |
| otherwise, while the holdings are being read | `reading` | says what happened, asks nothing |
| otherwise | `read` | says what happened and that the page has read again |

A flag that `reread()` takes back would be wrong in both directions: it would go when the reading fails, and stay when the page read by itself.

### The words

| State | Words |
|---|---|
| `unread` | "What Charter holds under this id changed since this page read it. Nothing was registered. Read what Charter holds, then decide." and the button "Read it again" |
| `reading` | "What Charter holds under this id changed since this page read it. Nothing was registered." |
| `read` | "What Charter holds under this id had changed, and nothing was registered. This page has read it again since: check what it shows now, then decide." |

- "What Charter holds under this id" replaces "Charter's copy of this pack". Charter refuses with 412 also when the page knew of no pack and somebody registered one meanwhile. Pull request 40 has the same first sentence.

- "Changed since this page read it" is untrue once the page has read again; it is what makes the page look old. So the last wording puts it in the past. It does not say "because": a preview registers nothing anyway.
- "This page" and not "the table": a pack of the person's own need not be in the index. The form says what is held under its id, or offers to register when nothing is.
- "Check what it shows now, then decide" and no advice: the other registration may have done what this person wanted.
- The box and its colour stay: what the person asked for did not happen.

### Between the 412 and the end of the reading

The notice asks for nothing. The page already says "Reading what Charter holds again…" right below. A button there would ask for what is under way, and would vanish under the hand of a quick person.

When the person pressed the button, the notice and the button stay until the answer. The button keeps the focus, and nothing jumps if the reading fails again. This is also the rule of the mission `stale-notice-goes`.

### Focus

When the button goes, focus that was lost with it moves to the heading of the registration in hand, without scrolling. "Reading again" in the documents of `claude/focus-after-retry` says: focus goes to the section, and focus that is elsewhere is left alone. The section here is the registration: its notice, which the person was at, now has new words, and they follow its heading. The page's main heading, where the other "Read it again" sends focus, would be the top of the page. The page of an activation sends it to the chosen tab, because there the notice is gone.

The page's existing effect does this. It now remembers where to go instead of only that it was asked.

## Implementation Concern Map

### IC-01 - The notice

- **Purpose**: Ask only for what is not done; say what stands.
- **Relevant requirements**: FR-001, FR-002, FR-003, FR-004, FR-005
- **Affected surfaces**: the files above
- **Sequencing/depends-on**: none
- **Risks**: asking for what is done, or not asking when the pack could not be read; a conflict with pull request 40.
