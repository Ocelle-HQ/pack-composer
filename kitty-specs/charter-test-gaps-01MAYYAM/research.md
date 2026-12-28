# Research: Charter test gaps

Two profile-loaded delegates grounded the mission on upstream `main` at `8d72e3f`: one by mutation, one by reading for tests that could pass wrongly.

## Are the gaps real?

Each edit below was made alone in a scratch copy and the existing 77 tests were run.

| Behaviour | Edit | Result |
|---|---|---|
| Later page appends | drop the new items | 77 pass |
| Stale later page dropped | remove the generation guard in `loadMore` | 77 pass |
| Refused later page shown | set `moreView` to null | 77 pass |
| Stored packs first | put added packs first | 77 pass |
| Others in Charter's order | use click order | 77 pass |
| `changed` | always true | 77 pass |
| `allowUnchanged` | remove its branch | 77 pass |
| Required fields (id; URL, ref, path; archive) | remove each guard | 77 pass |
| Empty commit, empty digest left out | always set them | 77 pass |
| New registration cancels the old | outer `switchMap` to `mergeMap` | 77 pass |
| Blank id not sent | send it | 77 pass |
| Create navigates; delete navigates | remove the call | 77 pass |
| Restyle a code block | `rounded-lg` to `rounded-md` | 1 fails, though nothing broke |
| Links keep their target | disallow `href` | 77 pass |
| Frames, forms, inputs, styles removed | allow those tags | 77 pass |
| Sanitiser present | return the raw HTML | 3 fail (already covered; keep those three) |

Nothing upstream supersedes the mission: no other branch carries tests for these behaviours.

## Decisions

- **Decision**: resolve answers by hand, one promise per `load`. **Rationale**: a stale answer proves the guard only when it arrives after the new one. **Rejected**: the fixture's immediate answers, which cannot be reordered.
- **Decision**: test following on `RegistrationState`, with simulated time and a distinct registration id per request. **Rationale**: the page disables its buttons while following, and the fixture answers `R1` to every request. **Rejected**: a page-level test.
- **Decision**: drive the form and the pack chooser through the DOM and check what they emit, with `toStrictEqual`. **Rationale**: `toEqual` ignores a member that is `undefined`. **Rejected**: calling protected members.
- **Decision**: register stub routes and check the router's URL. **Rationale**: it proves arrival, not a call. **Rejected**: a spy on `navigate`.
- **Decision**: test sanitising on `renderMarkdown`. **Rationale**: Angular sanitises `[innerHTML]` again, so a component test would hide a missing sanitiser.
- **Decision**: check that styled elements carry some class, never which. **Rationale**: it keeps "is styled" without pinning a name.

## Defects found, reported and not pinned (C-004)

| Defect | Evidence |
|---|---|
| An activation with id `new` opens the create page instead | reproduced |
| `class` on raw HTML in Markdown survives sanitising | reproduced |
| The form keeps a chosen archive after switching source and back, while its input is empty | read in code |
| Task-list checkboxes and image alt text vanish from Markdown | reproduced |
| An empty first page with a next cursor never offers more | reproduced |
| A submission blocked for an unreadable revision does not stop following the earlier one | reproduced; not reachable from the page |
| After a 412 or a replacement, held revisions are not read again | reported by the sibling mission, which owns it |

## Squad findings and their disposition

| Finding | Disposition |
|---|---|
| Cover stale first page, stale later page, stale refusal and late arrival | accepted: FR-002, edge cases |
| Refusal must keep rows and allow a retry of the same page | accepted: FR-003 |
| Cancellation has three stages; ids must differ | accepted: FR-008, decision above |
| `toEqual` hides `undefined` | accepted: decision above |
| Stored order must differ from Charter's; clicks in reverse; pack missing from the offering | accepted: FR-004, edge cases |
| Whitespace id; answered id differs from typed id | accepted: FR-009 |
| Dialog renders outside the fixture; nothing sent before confirming | accepted: FR-010 |
| Safety checks pass on an empty rendering | accepted: FR-012 |
| `reload()` in the middle of a load | accepted: part of FR-002's tests |
| Product defects | deferred_with_rationale: C-001 and C-004; reported to the orchestrator |
| FR-008 is a state guarantee; ids must be distinct (both spec reviewers) | accepted: FR-008, Assumptions |
| "No empty write" overclaims | accepted: FR-005 limited to a create; the other case is meant (Assumptions) |
| Handlers on `<img>` test nothing; test the function, not the component | accepted: FR-012 |
| Start from a complete form and blank one field at a time | accepted: FR-006 |
| "Stays on the page" passes if nothing ran | accepted: FR-009, FR-010 |
| One mutation per guard or clause | accepted: NFR-001 |
| Keep one name-free styling check and the fence language | accepted: FR-011 |
| Do not depend on what the sibling mission changes in the registration state | accepted: C-002 |
| Parallel mutation runs contaminate each other in one checkout | accepted: the packages run one after the other |
| The mutation runner could report 0 problems falsely (lost jobs, unlisted specs, survivors filed as harmless, shared or ambiguous names) | accepted: `mutation/mutate.py` now counts each as a problem; tried on each case |
| A pack comparison by count only would survive | accepted: WP01 T002, T007 |
| No test shows a refused later page on a page | accepted: FR-003, `pages/load-more.spec.ts` |
| In stage 2 of following no answer is pending; a file cannot be blank spaces | accepted: WP01 T003, T004 |
| "Some class" misses the fallback for levels 5 and 6 and list markers | accepted: WP02 T008, compared without names; the final tests name `list-decimal`, because the number is content |
| Removing `trim()` for blank Markdown changes nothing | accepted: WP02 T010 names another mutation |
| Escape tests need an allowed tag; only assertions count as red | accepted: both prompts |
