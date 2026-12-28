# Research: Explorer truth fixes

Checked on upstream `main` at `8d72e3f`, by a grounding review with probe tests.

## The defects are real

| Issue | Observed | Cause |
|---|---|---|
| #24 file | 0 files shown, the first archive sent | `registration-form.ts`: the `@switch` recreates the field, the `file` signal changes only when a file is picked |
| #24 following | an earlier registration's answer replaces the refusal | `registration.state.ts`: `submit()` returns before the stream that ends following |
| #27 | the link to `new` in the list shows "New activation"; creating the id `new` leaves the form on screen without a word | `charter.routes.ts`: `activations/new` comes before `activations/:activationId` |
| #28 | "This pack holds no artefacts." and no "Load more", though a next page is named | `paged-list.ts`: a page without items is `empty`, and `hasMore` needs `ready` |

Nothing on the three open branches repairs any of them.

## Boundaries

- #24: every way of leaving the archive source. The tabs keep the form in the page, so they do not lose the field.
- #27: no other fixed path shares a segment with an id. `packs` has none.
- #28: two pages use the list. The state must be judged again after each later page, or a list that ends without any item keeps a table without rows.

## Found nearby, not in this mission

Reported to the orchestrator.

1. A list of activations in which Charter could read none says "Charter stores no activation yet." The operator added this one to the mission (FR-007).
2. When a new read of the summary drops the chosen state, the filter shows "every state" while the old one is still asked for.
3. A pack the stored document names but the offering lacks has no checkbox, yet is kept when packs are saved.
4. By reading only: the host answers 404 when a page whose id contains a dot is loaded directly.
5. "New activation" says "Charter holds no packs to build on yet." when Charter answers no pack but reports refused closures. The offering page handles the same answer rightly. The orchestrator added this one (FR-008). No other list was found that calls something empty that is not.
6. The Packs tab of an activation does not show refused closures. It does not say that there are none.
7. "Load more" loses the focus when it goes, while the next page is read.

## Not known

- Whether Charter accepts the id `new`, and whether it ever answers an empty page with a next one.

## Review of the spec

| Finding | Outcome |
|---|---|
| A next page without a cursor was undefined | not empty, no "Load more"; edge case added |
| The new list state had no axe check | NFR-003 asks for one |
| Focus is lost when the last page turns the list empty | exists today at the press itself; reported |
| "Every activation opens" promised too much | narrowed to `new` |
| The documentation line would conflict with an open branch | own bullet before "Feature boundaries" |
| Red first asked of tests that pin what works | limited to defects |
| Visible choices need a decision | left to the mission by the brief; named in the pull request |
| The outcome of an earlier registration goes unsaid | accepted and stated |
| Nobody owned the follow-up edit | whoever merges second |

## Review of the tasks

| Finding | Outcome |
|---|---|
| Nobody was given the merged-tree proof | assigned to the landing check |
| A test waiting on `state.offering` would not compile after a merge | wait on `canSubmit()` |
| A control sent after the refusal sends nothing on an open branch | control goes first |
| An exact object would break on an open branch | same object checked instead |
| Loaded items alone pass on the unfixed code | status checked too |
| Guards were not told apart from red tests | listed and proved by breaking the edit |
