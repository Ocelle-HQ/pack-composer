# Quickstart: An activation says why its facts are missing

From `web-ui/`, after `npm ci`:

```bash
npm test -- --watch=false
npm run build
```

From `host/`:

```bash
npm test
```

To see the tests fail first, restore `activation.page.ts`, `activation.state.ts` and `charter-view.ts` from `b71230f` and keep the new spec file. Its last test asks for `facts`, which that code does not have, so add one line to the class `ActivationState`, below `summary`: `readonly facts = this.summary.view;`. Then 18 tests fail and 3 pass.

By hand: start the host and the page as the README says, and open an activation. Block requests to `/activations/{id}/artifacts` in the browser's tools, only without a query, or the list below fails too. Press "Read again": the top says what could not be read and why, with a button. Stop blocking and press that button: the revision, the fingerprint and the counts come back.
