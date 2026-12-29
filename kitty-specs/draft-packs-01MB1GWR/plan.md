# Implementation Plan: Edit packs as drafts, and make an agent profile from what a pack holds

**Branch**: `claude/mission-6-draft-packs` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)
**Input**: Mission specification from `kitty-specs/draft-packs-01MB1GWR/spec.md`

The plan is for direction A, the recommended one. What changes for B or C is at the end. No tasks are made until the operator has chosen.

## Summary

A new area "Drafts" opens an archive into memory, or starts an empty pack. People change its files as text or through forms made from Charter's published schemas, check the whole draft with Charter's dry run, and register it once. Everything happens in the web UI. The host and Charter do not change. It is built in five pull requests, each useful alone; the fifth is issue #7.

## Technical Context

**Language/Version**: TypeScript, Angular 22 (standalone components, signals)
**Primary Dependencies**: those present, and `yaml` (ISC, no dependencies, 30 kB compressed) at run time and `ajv` for development, both if the operator agrees
**Storage**: N/A; a draft is in memory
**Testing**: Vitest through `npm test` in `web-ui`, with the fixture port; axe through the setup of `claude/15-axe-checks`; a round trip over a fixture set made from Open Packs; one run against a real Charter per pull request
**Target Platform**: current browsers (compression needs Chrome 80, Firefox 113, Safari 16.4), served by the local host
**Project Type**: web (existing `web-ui`)
**Performance Goals**: 500 kB opened, and packed, in under one second each
**Constraints**: `docs/architecture.md`, project rules PC-001 to PC-015, the host's page policy (`script-src 'self'`), no budget warning
**Scale/Scope**: packs of up to about 500 files; six pages; one draft per tab

## Charter Check

| Rule | How the plan keeps it |
|---|---|
| PC-001 Charter decides | **One exception, below.** Otherwise no rule of Charter is copied: no version comparison, no resolving, no judging of references. No finding of the page blocks a check or a registration |
| PC-002 Words are Charter's | Its answer is shown as it came, in a block of its own. The page never reads meaning out of a `detail` |
| PC-003 Unavailable is never empty | Every read (held pack, its items, dependencies, schemas) has loading, ready, refused and unavailable. "Cannot compare" is not "nothing goes away" |
| PC-004 Never write unseen, never retry | One write. `If-Match` with the revision on screen, or `If-None-Match: *`. A 412 ends it |
| PC-005 The host only carries | No change |
| PC-006 Keep the layers | Pure functions in a new folder `draft/`; state, organisms and pages where they belong today |
| PC-007 Accessible | Focus table below, one announcer, axe on every state, by hand with a screen reader |
| PC-008 Untrusted content | Limits while unpacking, text shown as text, Markdown through the present renderer, YAML with an alias limit |
| PC-010 Documentation | In the commit that changes behaviour |
| PC-014 The operator decides | Direction, the two dependencies, the exception |

**The exception to PC-001.** Checking a file's shape in the browser is a check before Charter's. The maintainer allowed it on 29 December 2026: until charter #918 is built, the published JSON schemas may be used in the browser for one item. It is limited to this: the schemas unchanged, the result under "This page found", nothing blocked, and it goes when #918 comes. If the operator does not want it, pull request 3 is built without the checks; the forms stay.

## Text proposed for `docs/architecture.md`

The maintainer decides on these words. "No pack-source authoring." becomes:

> - No pack-source repository. A pack can be changed here as a **draft**: unsaved state of the page, in one browser tab, never in the host, in browser storage or in Charter. The person can save it as a file, the same archive Charter registers. It becomes Charter's only through one registration of the whole pack. Where a pack has a repository, that stays its source, and the saved file is meant to go there.

In "Rules the code keeps", new:

> - **A draft has two voices.** What the page finds (a file is no YAML, a shape does not fit Charter's published schemas) is shown as the page's own finding and blocks nothing. What Charter says is shown unchanged, with the state of the draft it was about. The page compares no versions, resolves no dependency and judges no reference.
> - **A draft outlives a change of page.** Its state is provided by the route of the drafts area, not by a page, so that it is still there when the person comes back. It is the only such state besides the connection.

In the table, `features/charter/state/` gets "plus the draft, provided by its area", and a row is added:

> | `features/charter/draft/` | Pure functions on a draft: archive, change of a YAML value, relations, findings. No Angular, no port | nothing |

`README.md`: "Removing packs and authoring pack files are not offered" becomes "Removing packs is not offered", and the note "Authoring pack source … happens in the pack's own repository, not here" becomes a short guide to drafts.

Wayfinder says "Administration is not authoring. Pack source is authored and versioned where it lives, in a pack's own repository." The maintainer said that this needs new wording. That is Wayfinder's change and not part of this.

## Design

### Pages

| Address | Shows |
|---|---|
| `/drafts` | Open or start; or, if there is a draft, go on with it |
| `/drafts/content?file=…` | Files by kind, one of them as form or text |
| `/drafts/check` | Charter's answer, and what the page found |
| `/drafts/register` | Held beside draft, what it does, the press |
| `/drafts/new-profile?step=…` | The guide (pull request 5) |

A file is a query parameter, so no address needs a new shape in the host. After a reload these addresses find no draft and say so, with a way to `/drafts`. The Register page gets one line that leads to Drafts, and `/drafts` one that leads to the archives of Open Packs. Its flow is not touched.

### The draft

`DraftState` is provided by the parent route of the area. Angular keeps such a provider after the route is left, which is what is wanted (tried with Angular 22 in a browser); a test holds it to that. It has the files as opened, the files now, where it started, what was last saved, and the last answer with the number of the state it was about. Each change makes a new number, so "this answer is about the draft before your last change" is one comparison. Shapes are in [data-model.md](data-model.md).

`beforeunload` is set only while there is something unsaved. "Unsaved" compares contents, not a flag. Saving offers a file named `java-3.2.0-draft.tar.gz` and says "handed to the browser at 14:05".

### Archives

- **Reading**: `DecompressionStream`, counted while it runs, stops at 32 MiB; then a tar reader for plain, GNU long-name and pax path headers. Any other entry type, path outside the archive, `\`, absolute path, character Charter does not take, second path that is equal or differs only in case, or more than 10,000 entries: no draft, with the entry named. One top folder is taken off if all files share it.
- **Writing**: plain tar with fixed time, owner and order, then `CompressionStream`. The same files give the same tar bytes. About 100 lines for both, tested against archives from GNU tar, macOS tar, `git archive` and Open Packs' own.
- No package: the two in question bring more than is used here. Zip and folders come later if asked for.
- `pack-manifest.yaml` is left out when anything changed, and kept when nothing did.
- These limits are Charter's, copied as a safety limit for this browser. They are not a judgement: a draft over them can be saved.

### Changing YAML

A form never writes a file anew. It finds the byte range of the value with `yaml`, replaces only that, reads the result again, and compares it with what was meant. If they differ, nothing is written, and the form leads to the text. New text is written plain where that reads back the same, else in double quotes, and as a block when it has several lines. Files with anchors are text only. Research R5 has the numbers.

### Forms and schemas

The schemas of the packs contract that rc.10 reads are copied into the web UI with their licence, version and checksum, and are never edited. One script makes the validators at build time, because the page policy forbids making them at run time. One recursive form component reads the schema; there is no component per kind. The shapes it handles are in the spec (story 4). The help texts of our own are one file, keyed by kind and field. The toolguide's guide file is the only special case.

If `/info` names another `packsContractVersion`, the page says that its checks may not fit.

### Checking, and where #918 goes

The page asks for a check through one function: draft in, answer out (problems with pointers, or accepted, or no answer). Today it sends the dry run and follows it with `followRegistration`. When Charter has #918, a second function with the same answer checks one item while it is edited, and the schema checks go. Nothing else has to change.

A pointer is `<file>#<JSON pointer>` or a file. It is looked up in the draft: file and field found, only the file, a file that is not in the draft, or no pointer. The page follows it as far as it goes and never searches in `detail`.

### Registering

1. Read the offering, and find the pack by descriptor id. Then read that pack for its revision, and every page of its items.
2. Show held beside draft, with the version as opened. Say what goes away, what cannot be known, what happens to activations, and `modified` in plain words.
3. Ask for the confirmations the spec names (story 3, scenarios 3 and 9).
4. Send once, with the precondition. Follow. Show the end as the Register page does, with the same organisms.
5. If it succeeded, the draft goes on from the new revision.

"Is this the pack Charter holds?" is a dry run of the untouched files. The answer `unchanged` is the only one that removes the first confirmation.

When Charter has #919, "From a pack Charter holds" becomes a way to start: fetch the archive, open it with the same reader, remember its revision. The confirmation is then not needed.

### The profile guide

Four steps and a review over one value in memory: the profile. The review writes the file and the lines for the relation file with the same functions the forms use. Then the guide is done and forgets everything. Items to follow come from the draft, and from the held packs its `depends_on` names. A relation is written beside each reference if the person leaves the tick. In packs with split relations, the lines are only shown.

### Focus and announcements

| When | Focus goes to |
|---|---|
| A draft starts | the heading of the content page |
| Another file, form to text, another step | the heading of what opened |
| "Go to scope" | the field; in text, the line; if there is no such field, the file's heading |
| An item is added | its first field |
| A list entry is moved / removed | stays on its button / the next entry, or "Add" |
| A dialog closes | the button that opened it, or the page's heading if that is gone |
| A check or registration ends | nowhere; it is announced |

One polite announcer in the area. `ProblemView` is used with its `quiet` input. Tab leaves the text field, and a line beside it says so. The text editor is a plain text field with line numbers beside it; a code editor package would add weight and a keyboard trap.

On narrow windows the file list becomes one selection field. The header of today overflows already, by 196 px at a width of 390 and by 266 px at 320, and one more link makes that worse; pull request 1 lets it wrap.

## Project Structure

```
web-ui/src/app/features/charter/
├── draft/        # new, pure: tar, archive, draft, yaml-edit, pointer, shape, relations, schemas/
├── state/        # draft.state.ts, draft-check.ts, draft-registration.ts
├── organisms/    # file list, text field, schema form, findings, held beside draft, profile steps
├── pages/        # drafts, draft-content, draft-check, draft-register, new-profile
└── testing/      # archives of small packs
```

`web-ui/src/app/layout/app-shell.ts` gets the link. `docs/architecture.md` and `README.md` as above.

## Build steps, one pull request each

Sizes are estimates, in lines without generated files. The parent-packs work was about 900 lines and tests for one page.

| # | Pull request | A person can | Requirements | Code | Tests |
|---|---|---|---|---|---|
| 1 | Open, change as text, save | open a pack or start one, change any text file, add and remove files, save it | FR-001 to 009, 024, 027, 028, 026 | 1,300 | 900 |
| 2 | Check and register | check with Charter, go to the problem, register once | FR-010 to 018, 029, 026 | 900 | 900 |
| 3 | Forms | make and change items and `pack.yaml` without knowing the format | FR-019 to 022, 012, 026 | 1,300 | 900 |
| 4 | Relations | relate items | FR-023, 026 | 400 | 350 |
| 5 | Profile guide (**#7**) | make a profile from what is there | FR-025, 026 | 800 | 600 |

- **1** needs no new permission from Charter and never talks to it. It needs `yaml` only from 2 on (to find the field), except to read name and version of `pack.yaml`; so the package comes with 1.
- **1 alone is honest**: the saved file can be uploaded on the Register page.
- **4** can be left out of the first release. **5** needs 1 and 3, and the function of 4 that writes a relation. If 5 comes before 4, it brings that function.
- Each pull request updates `docs/architecture.md` for what it brings. **1 waits for the maintainer's word on the text above.**

## Which open pull requests are needed first

| Branch | Why | For |
|---|---|---|
| `claude/15-axe-checks` (22) | the axe setup | 1 |
| `claude/filter-and-dot-ids` (33) | addresses with dots; the header and routes change there too | 1 |
| `claude/18-registration-display` (21) | matching by descriptor id, `stale` | 2 |
| `claude/8-parent-packs` (40, draft) | `followRegistration` as a function; quiet `ProblemView` | 2 |
| `claude/markdown-fixes` (30) | the preview of Markdown files | 1, only the preview |

`claude/16-test-gaps`, `explorer-fixes`, `17-https-allowlist`, `mission-type-page`, `readable-links` and `5-graph-view` are not needed. Several touch `docs/architecture.md` and the navigation, so they will conflict there in small ways. If 40 waits long, its first commit, which only takes the function out, could land alone.

## Risks

| Risk | What is done |
|---|---|
| A person loses a draft | Said on every page; unsaved changes counted; the browser asks; saving is one press |
| A colleague's work is replaced | Found by descriptor id, revision named, confirmation unless Charter said `unchanged` |
| A form damages a file | Only the value's bytes; read back and compared; round trip over the fixture set |
| The schemas and Charter drift apart | Version compared with `/info`; findings never block |
| An archive made to harm | Limits while unpacking; nothing executed, nothing linked |
| The generic form is hard to use | Help texts; tried by people before 3 lands; text is always there |
| Charter's API changes with #918 or #919 | One function for the check, one more way to start |

## If another direction is chosen

- **B, editing in place**: 1 and 2 stay in substance. The pages of the explorer need a second source, the draft, and every one of them a sign for which is shown. About 40% more in 1 and 3, and it conflicts with four open pull requests. Files without a page of their own (`pack.yaml`, relations, guides) need one.
- **C, one question at a time**: 1 and 2 stay. Forms become sequences with their own texts per kind, so 3 grows by about half and no longer follows the schema alone. It suits 5 best; A's guide already takes that from it.

## Decisions open

The seven in the spec. None was made here.

[NEEDS CLARIFICATION: which direction is built. Recommended: A] <!-- decision_id: 01MB1H3CPRP754DRY60M9QAKJV -->
[NEEDS CLARIFICATION: the `yaml` package. Recommended: yes] <!-- decision_id: 01MB1H3EZ78VXARW10BH1TP1CA -->
[NEEDS CLARIFICATION: schema checks, and the exception to PC-001. Recommended: yes, with Ajv at build time] <!-- decision_id: 01MB1H3H7SJK26693TC55N94DH -->
[NEEDS CLARIFICATION: no start from a held pack until #919. Recommended: yes] <!-- decision_id: 01MB1H3KFV97XKAB4NM3H87EB8 -->
[NEEDS CLARIFICATION: a relation beside each reference. Recommended: yes, can be unticked] <!-- decision_id: 01MB1H3NQ9SK751SJ10H2GMW36 -->
[NEEDS CLARIFICATION: **maintainer**: the architecture text above] <!-- decision_id: 01MB1H3QVARVZ94HEXV9F6QW50 -->
[NEEDS CLARIFICATION: **maintainer**: copies of the published schemas] <!-- decision_id: 01MB1H3T50PSDZS6293KW7KVA5 -->
