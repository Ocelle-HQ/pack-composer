# Landing review: filter-and-dot-ids

The last check before the clean branch is offered for a pull request. Commit ids of the clean branch: `4166a70` (#31) and
`82c82ff` (#32).

## Each commit alone

Each in a fresh clone after `npm ci`. The base has 77 web UI tests and 20 host tests.

| Commit | Web UI tests | Host tests | Production build |
|---|---|---|---|
| `4166a70` | 85 pass | 20 pass | passes, no budget warning |
| `82c82ff` | 85 pass | 39 pass | passes, no budget warning |

Of the 27 new tests, 20 fail on the unfixed code on the assertion they are about; 7 are guards, each proved by breaking
the code it guards. See `red-proof.md`.

## With the open changes (NFR-003)

Merged on `main` at `8d72e3f` in this order, then tested as one tree:

| Branch | Commit |
|---|---|
| `claude/18-registration-display` | `9b37023` |
| `claude/15-axe-checks` | `4053d64` |
| `claude/16-test-gaps` | `d9e075e` |
| `claude/explorer-fixes` | `4686a20` |
| `claude/markdown-fixes` | `b806dec` |
| `claude/filter-and-dot-ids` | `82c82ff` with the Spec Kitty files |

- 0 conflicts, and the Spec Kitty project files are the same in all of them.
- 405 web UI tests, 39 host tests and 46 browser accessibility checks pass, and the production build passes. Without this
  mission the same tree has 397, 20 and 46.
- One known edit is needed there, and it does not come from this mission: `activations/new` becomes `activations/-/new`
  in `web-ui/e2e/accessibility.spec.ts`.
- axe finds nothing in the State filter when it keeps a state the summary left out, or when the summary is refused, in
  light and dark. This was a single run, not a test that stays.

## Second opinion on the whole change

Two fresh reviewers: one for correctness and security, one for design and wording. Both approve.

| Finding | Outcome |
|---|---|
| An address with a backslash that climbs, such as `/packs/a\..\b.js`, got the page where it had a 404: the shape was tested after the address had been parsed | repaired: tested as sent, so the task's `url.pathname` no longer holds; two test rows, one of them red before; the same reviewer confirmed it |
| `/packs/a%00.js` gets the page | accepted, as in the plan: only `index.html` is sent |
| The documentation did not name encoded separators | added |
| "whatever its ids hold" in the commit message said too much | "whatever dots its ids hold" |
| No record of the merged tree and no landing review yet | this file |
| A tracer file was missing, and the plan did not list the red proof | added |
| A line-wrap commit of its own | folded into the commit for #32 |

After that repair, 4,000 made-up addresses (dots, encoded separators, backslashes, control characters, queries) were sent
to the host of `main` and to this one. 436 answers differ. Each is a 404 that became the page, at an address with the shape
of a pack, an activation or an artefact.

## Maintainer's pass on the open pull request

Approved, with one minor finding.

| Finding | Outcome |
|---|---|
| The test with a query stayed green when the query was not cut off before the address is judged | the query holds an encoded slash now, and the test fails without the cut (404 !== 200); no product file changed, and the number of tests is the same |

## Still needed, still fitting

- `main` had not moved, and no open branch repairs either issue.
- The layers of `docs/architecture.md` are kept. It changes in the same commits; `README.md` describes neither behaviour.
- No new dependency, no skipped or weakened test, no existing test edited.
- Acceptance waived the check for `src/` and `tests/` at the top, because this repository has `web-ui/` and `host/`.

## Not verified

- A running Charter: whether it leaves a state out of the summary or counts it as 0, and which characters its ids may hold.
- Browsers other than Chromium, and a screen reader.
- Ids with a dot on the development server, port 4200.
