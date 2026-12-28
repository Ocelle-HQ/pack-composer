# Pack Composer web UI

The Angular application of Pack Composer. See the [repository README](../README.md) to run it with the host and a
local Charter, and [docs/architecture.md](../docs/architecture.md) for how it is arranged.

```bash
npm ci
npm run build      # into dist/web-ui/browser, which the host serves
npm start          # development server on http://localhost:4200/, forwarding to the host on port 4310
npm test -- --watch=false
npm run test:a11y  # axe on every page in a browser, light and dark, without a Charter
```

Run `npx playwright install chromium` once before the first `npm run test:a11y`. Install with the npm that
`packageManager` in `package.json` pins (11.16.0); older ones ignore its list of allowed install scripts.

## Theme

The look comes from [`@open-kitty/design`](https://github.com/open-kitty/open-kitty-design): its semantic `--ok-*`
tokens and its typefaces. `src/open-kitty-theme.css` maps the app's theme properties to those tokens in one place,
over the neutral theme in `src/neutral-theme.css`. Remove the `open-kitty-theme.css` import from `src/styles.css` and
the app uses the neutral theme. Light, Dark and System set both the `dark` class and `data-theme` on the root element,
so the tokens follow the app's choice.

