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
