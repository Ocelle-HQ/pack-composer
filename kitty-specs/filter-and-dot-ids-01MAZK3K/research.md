# Research: Filter agreement and ids with a dot

Checked on upstream `main` at `8d72e3f`.

## The defects are real

| Issue | Observed | Cause |
|---|---|---|
| #31 | the filter shows "every state", the list asks for the old state | `activation.page.ts` lists `state.summaryEntries()`, which is empty after a failed read; `state` in `activation.state.ts` stays. A select whose chosen option goes falls back to its first option without an event |
| #32 | `/activations/my.project`, `/packs/my.pack` and `/packs/foundation/directive/a.b` answer 404 `host_not_found`; without the dot 200 with the page | `serveStatic` in `host/src/server.mjs` takes any missing file whose address has an extension for an asset |

No open branch repairs either.

## The production build

`index.html`, `main-*.js`, `chunk-*.js`, `styles-*.css`, `favicon.ico` and `theme-init.js` at the top; fonts and their licences in `media/`. There is no `assets/` folder.

## The host before the change, over that build

| Address | Answer |
|---|---|
| `/packs/a%2Fb` | the page |
| `/packs/a%2Fb.js`, `/packs/..%2f..%2fx.js` | 404 |
| `/packs/a/b.js`, `/chunk-OLD.js`, `/media/nope.woff2`, `/assets/nope.js` | 404 |
| `/packs/%zz.js` | 400 |

## Where the open branches touch the same files

- `claude/explorer-fixes` changes `activation.state.ts` at the list of activations and `activation.page.ts` from the effective table on. Neither is beside the lines changed here.
- `docs/architecture.md`: the rule "No composition in the frontend" and the host's list are left alone by all five.
- `host/src/server.mjs`: by none.

## Not known

- Whether a running Charter leaves a state out of the summary or counts it as 0.
- Which characters Charter allows in an id.

## Found nearby, not in this mission

Older than this change, and reported to the orchestrator.

1. "Read again", or a write, during the very first read of the summary does not read the summary a second time: `resource.reload()` does nothing while a first load runs. The strip can then show counts from before the write.
2. When the summary is refused or unavailable, its strip disappears without a reason.
3. When the options change while the list of the select is open, the browser may commit another option than the one marked. Filter and request still agree.

## Review of the spec and the plan

Two reviewers, one for each issue. Each tried the plan on a copy: the filter in Chromium with 150 random summaries, the host with some 65 addresses. No finding blocks.

| Finding | Outcome |
|---|---|
| #31: "every state" can be tested so that it passes on the unfixed code | the test picks as a person does, and sees the chosen state first |
| #31: the charter check claimed too much about a summary that cannot be read | narrowed |
| #31: three older faults nearby | listed above, not repaired |
| #32: raw or decoded address was left open, and one reading loosens a check | the address as sent; tests added |
| #32: reusing the pattern of the forwarded operations would miss `@` and `:` | named in the task; tests added |
| #32: a control character with a dot now gets the page | accepted and stated: without a dot it does today |
| #32: the host repeats the shape of the routes | a comment at the rule and the line in the documentation |
| #32: matrix parameters on pages without an id stay 404 | accepted: nothing links there |
| #32: simpler rival, everything below the two segments | added to "Not chosen" |

## Review of the tasks

| Finding | Outcome |
|---|---|
| A guard that knows only `%2F` in capitals, or only short addresses, would pass | both cases and long addresses tested |
| No test for a state Charter counts as 0 | added as a guard |
| Another activation was checked only once its summary was in | checked while it is read as well |
| The look in Chromium did not name the case it is for | named: the option moves in the list |
| `/packs/a%2Fb` could change unnoticed; empty parts could be miscounted | added as guards |
| A test called red is a guard, and the way back is not reached on the unfixed code | said so in the red proof, and proved by breaks |
