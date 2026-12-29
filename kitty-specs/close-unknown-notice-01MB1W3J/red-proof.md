# Red proof

The new tests were run on the code just before the fix: all 4 fail on the same expectation, that "Dismiss" is there.

| Test | Message seen |
|---|---|
| goes to the chosen tab when "Dismiss" closes it (not known) | expected undefined to be defined |
| goes to the chosen tab when what was not known is read again and then dismissed | the same |
| goes to the chosen tab when what was not known is dismissed while Charter is still away | the same |
| lets the person close the notice that it is not known whether it was deleted | the same |

## Breaks

Each was made alone in a copy, and the 108 tests of the notice, the focus and the delete were run.

| Break | Tests that fail |
|---|---|
| the button is not there | 4 |
| the button also reads again | 1 |
| the button stands inside the alert | 1 |
| the notice goes by itself once the activation is read again (`staleReread` true also for the unknown outcome) | 5 |

## With the fix

315 web UI tests (311 of the base; one of them got a fourth row and one more expectation, none was weakened) and 20 host tests. The production build gives no warning.

## In Chromium

`design/check.mjs` runs the steps of the report against the real host and a stand-in for Charter that is stopped and started. On the build before the fix it finds no "Dismiss" in any of its 8 runs: 1100 pixels wide, 320 pixels, text at 200%, and both together, each light and dark. With the fix all 80 checks pass:

- "Dismiss" is there after "Read again", inside the width of the window, and nothing covers it.
- Tab reaches it after "Delete". Enter closes the notice; the focus is on the chosen tab, where it is after closing a refused change too. Closing sends no request.
- It closes the notice also with the pointer, while Charter is still away, and after a delete that was not answered.
- axe reports the same before and after: `label-content-name-mismatch` once, and `color-contrast` five times in light at the normal text size. Neither is about the notice: the first is the link with the state of the connection at the top, the second the five tabs that are not chosen.

The page itself is wider than the window at 320 pixels (586) and with enlarged text (1170), before and after alike. `claude/enlarged-text` and `claude/narrow-top-bar` deal with that.

Pictures, each in light and dark: `design/before-normal-*`, `design/after-normal-*`, `*-320-pixels-*`, `*-text-200-*`.
