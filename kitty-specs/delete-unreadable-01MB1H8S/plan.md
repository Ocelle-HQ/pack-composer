# Implementation Plan: Delete an activation Charter cannot read

**Branch**: `claude/mission-delete-unreadable` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/delete-unreadable-01MB1H8S/spec.md`

## Summary

When Charter refuses the read of an activation with `500` or `422`, the page asks for Charter's list. If the list holds the activation with a revision, the page shows it and offers "Delete" at exactly that revision. If not, it says what the list says. Every other write keeps its present condition.

## Technical Context

**Language/Version**: TypeScript 6.0 with Angular 22.1
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Vitest 4 through `ng test` with jsdom and `TestBed`; Chromium against the released Charter; axe on the page in this state
**Target Platform**: browser UI
**Project Type**: web
**Performance Goals**: no further request for a readable activation, one for one refused as unreadable
**Constraints**: small edits that merge with 11 open branches and four mission branches on the same page and state; tests in a new file
**Scale/Scope**: 5 product files changed (6 with the dialog), 1 new organism, 2 documents, 1 new spec file

## Charter Check

- PC-001: the list decides what can be deleted; Charter decides whether the delete happens.
- PC-002: Charter's refusal stays on the page as it came.
- PC-003: the list has its own loading, refused and unavailable state on the page.
- PC-004: the revision sent is the one the confirmation showed, for the activation it named; `412` is reported and nothing is sent again.
- PC-006: the state asks the port; the new organism takes types only.
- PC-007: a section with a heading; axe in light and dark.
- PC-009, PC-010: red-first tests; both documents in the same commit.
- PC-015: no change to the port, the adapter, the host or any other write.

No violations.

## Design

| Part | Change | Not chosen |
|---|---|---|
| `activation.state.ts`: `list` | a read of Charter's list whose parameter is the activation's id while its read is refused with `500` or `422`, else nothing. That id is a `computed` of its own (`unreadId`), so reading the activation again does not start the list from loading; the page shows the section only while it is there. `reloadAll()` reads the list again too | asking the list always: a request for nothing. Charter's codes: C-002 |
| `activation.state.ts`: `listed`, `listedTarget` | what the list says of this activation: a revision, no revision (`unreadable`), or not there | the list as such on the page: the rule would sit in the template |
| `activation.state.ts`: `deleteListed(target)` | deletes at the target's revision, if the target is the activation in hand, it is still unread and nothing is in flight. Marks busy as `perform()` does. If the address has changed when the answer comes, it reports nothing on the other activation's page, and the page does not leave | widening `etag`: every other write would open too |
| `activation-editor.ts` | `deleteAtRevision()` puts the revision in quotes and maps the answer as `performIntent()` does, through one shared function. `ActivationOutcome` is a `WriteOutcome` that may say that its revision came from the list | a member on the `refused` line of `WriteOutcome`: an open branch changes that line |
| `write-outcome.ts` | on `412` after a delete at the list's revision: "The activation is no longer at the revision Charter's list gave. Nothing was deleted. Read it again, then decide." | the words of today: this page did not read the activation |
| `organisms/unread-activation.ts` | new: says what the list's answer means, with the revision | more text in the page's template |
| `activation.page.ts` | the section under the header; one sentence in the polite live region that was there, for a screen reader; "Delete" opens the confirmation with the target it will name, kept until the next opening; it closes when the address changes or the read is no longer refused with `500` or `422` | reading the revision when confirmed: the list may have been read again in between |
| `ui/confirm-dialog.ts` | only if the revision, 71 characters without a space, does not fit: the description may then break anywhere | a shorter revision: it would not be the one sent |

The confirmation keeps its target (`activationId` and `revision`) from the moment it opens. Its words and the write both use that target, so what is sent is what was shown.

Documents: in `docs/architecture.md` one entry in "What is deliberately not here", because nothing but the delete is offered; in `README.md` one sentence in "Administer activations".

One product commit. Names and places were chosen so that the change merges with every open branch without a conflict.

## Project Structure

### Documentation (this mission)

```
kitty-specs/delete-unreadable-01MB1H8S/
├── spec.md, plan.md, research.md, tasks.md
├── quickstart.md, red-proof.md, landing-review.md
└── traces/              # approach, design decisions, tooling friction
```

No interface to Charter changes, so there is no `contracts/` and no `data-model.md`.

### Source Code (repository root)

```
README.md
docs/architecture.md
web-ui/src/app/ui/confirm-dialog.ts          # the revision did not fit
web-ui/src/app/features/charter/
├── organisms/index.ts
├── organisms/unread-activation.ts           # new
├── organisms/write-outcome.ts
├── pages/activation.page.ts
├── pages/delete-unreadable.spec.ts          # new
├── state/activation-editor.ts
└── state/activation.state.ts
```

**Structure Decision**: the tests are in a new file whose name no open branch uses.

## Implementation Concern Map

### IC-01 — Delete at the revision of the list

- **Purpose**: an activation Charter cannot read can be removed without writing anything unseen.
- **Relevant requirements**: FR-001 to FR-007
- **Affected surfaces**: the files above
- **Sequencing/depends-on**: none
- **Risks**: a revision sent that was not shown, or for another activation; the other writes opened by accident; the readable path changed.
