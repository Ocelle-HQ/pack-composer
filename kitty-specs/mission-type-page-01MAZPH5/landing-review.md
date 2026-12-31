# Landing review: mission-type-page

The last check before the clean branch is offered for a pull request. The product commit of the clean branch is `7306535`.

## The product commit alone

In a fresh clone after `npm ci`: 92 web UI tests and 20 host tests pass, and the production build passes without a budget
warning. The base has 77 and 20. Of the 15 new tests, 10 fail on the unfixed code on the assertion they are about; 5
are guards, each proved by a break. See `red-proof.md`.

## With the open changes (NFR-003)

Merged on `main` at `8d72e3f` in this order, then tested as one tree:

| Branch | Commit |
|---|---|
| `claude/18-registration-display` | `9b37023` |
| `claude/15-axe-checks` | `4053d64` |
| `claude/16-test-gaps` | `d9e075e` |
| `claude/explorer-fixes` | `f20b903` |
| `claude/markdown-fixes` | `e3292be` |
| `claude/filter-and-dot-ids` | `4b4a608` |
| this product commit | `7306535` |
| `claude/17-https-allowlist` | `6d630c9` |

- 0 conflicts.
- 421 web UI tests, 39 host tests and 46 browser accessibility checks pass, and the production build passes.
- One known edit is needed there, and it does not come from this mission: `activations/new` becomes `activations/-/new`
  in `web-ui/e2e/accessibility.spec.ts`.
- `claude/mission-readable-links` at `3ffe209`, a mission still at work in two of the same files, merged on top: 0
  conflicts, 444 web UI tests, 39 host tests and the same 46 checks pass, and so does the build. The host tests, the
  browser checks and the build were run on this larger tree.

## Accessible (NFR-005)

On the merged tree, with its axe checks: 0 findings on the page of a mission type under an activation and on a refused
one, in light and dark. These 4 checks were a single run and are not kept, because the file they belong in is not on
`main` yet. The page itself (`/activations/:activationId/:kind/:artifactId`) is among the 46 checks, with another kind.

## With a real Charter (NFR-004)

`service-v0.1.0-rc.10` with Open Packs `v0.4.0`, through the real host over a production build, in Chromium. Each pack link
was followed.

| Page under the activation | Before | After |
|---|---|---|
| mission types `software-dev` and `research` | "mission_type under"; State, Revision and Governance fingerprint empty, a dash for Reason and Policy, "Required: no"; the link ends in `undefined` and leads to 404 `mission_type_not_found` | "mission_type under my-project"; only "From pack: foundation"; the link opens the mission type |
| an asset | State empty, Reason a dash, "Required: no" | pack, policy, revision, fingerprint |
| a directive, an agent profile, a glossary, a routing catalog | complete | the same rows |

A reviewer saw the same, also for a tactic, a paradigm, a styleguide, a toolguide and a procedure. A skill rests on the
contract only: no pack held one in this activation.

## Reviews of the whole change

Two fresh reviewers, one for correctness and one for design, wording and the record. Both say: land.

| Finding | Outcome |
|---|---|
| No test held that one artefact's answer is never paired with another's address; the behaviour was right | test added, proved by a break |
| A comment in the types was hard to read | reworded |
| The record left out the empty revision cell of the activations' list | added to `research.md` |
| `required: null` would be shown as "no" | first declined, because the contract makes it a boolean that is always there or not at all; asked for again and done in the landing pass, as a defensive measure |
| The lifecycle of a mission type is read under a wrong name | another cause, listed in `research.md`; nothing untrue is shown with the packs released today |
| The record lacked the results of the merge, the browser and axe | this file |

The correctness review also held back and reordered answers while going from page to page, and tried ids with spaces,
slashes and other marks: no answer met another address, and every link kept the id.

## Landing pass on the open pull request

Two more fresh reviewers looked at the pull request. One said land, the other said to correct its description first.

| Finding | Outcome |
|---|---|
| No test held which activation is asked, although the page now names the one of its address | test added for both reads, each proved by a break |
| `required: null` would be shown as "no" | the row is closed for it too, with a test that failed first. This is defensive: the contract still rules it out |
| The rule in `docs/architecture.md` read as if it covered every page, and left out enforcement | it names the one page it covers, and enforcement, checked against the contract |
| The comment on the type depended on the order of the members and left out enforcement | reworded, checked against the contract |
| The badge's tone and the kind in the link are not pinned; `satisfiedBy`, `conditionallyOverriddenBy` and `suggestion` have no row | noted, not changed; the missing rows are older |

One fresh reviewer then checked these changes and broke the page in nine ways, and says: land. Two remarks: the commit
message said that an asset's page had the same fault, although its link worked, so the message now names what was wrong;
and naming enforcement for an asset could suggest that other kinds have one. The second stays as it is, because the
sentence is true.

The comparison with a real Charter above was made before this pass and not repeated. The only change to the page since
then concerns an answer Charter does not give.

## Still needed, still fitting

- `main` had not moved, and no open branch repairs this.
- The layers of `docs/architecture.md` are kept. It changes in the product commit; `README.md` describes the list, which is
  unchanged.
- No new dependency, no skipped or weakened test, no existing test edited.
- Acceptance waived the check for `src/` and `tests/` at the top, because this repository has `web-ui/` and `host/`.

## Not verified

- A skill under an activation with a real Charter.
- A mission type with a lifecycle of its own: no released pack has one.
- Browsers other than Chromium, and a screen reader.
