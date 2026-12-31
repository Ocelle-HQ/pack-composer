# Research

Measured in Chromium only, on the fixture build of the parent branch.

## Today

| Window, text, id | Dialog (top to bottom) | Its content | Focus |
|---|---|---|---|
| 320 x 500, 200%, my-project | 0 to 581 | 320 wide | Cancel, at 485 to 549 |
| 320 x 300, 200%, my-project | 0 to 581 | 320 wide | Cancel, off screen |
| 320 x 600, 200%, 40 times "a" | 70 to 531 | 715 wide | Cancel, 651 px wide |
| 320 x 640, 100%, 40 times "a" | 205 to 436 | 358 wide | Cancel |
| 1280 x 800, 100%, my-project | 317 to 484 | fits | Cancel |

- The focus starts on Cancel, goes round between Cancel and Delete, and returns to the Delete button of the page.
- Escape and a click beside the dialog do nothing: the library's defaults for an alert dialog switch both off (`disableClose`). Not changed here.
- The library sets the focus after the page is drawn (`autoFocus: 'first-tabbable'`). It does so in `afterNextRender`. What `afterRenderEffect` writes to the element in its default phase comes before that; its `read` phase and a signal bound in the template come after it, and the dialog then opens on Cancel, scrolled down.
- On a narrow window the buttons stand in reverse order (`flex-col-reverse`): Cancel is first for the keyboard and last on the screen.

## What the review of the plan measured

- With the scrolling part as a stop, Shift+Tab stays on it for ever.
- With the focus on Cancel at 390 x 844, a window that shrinks to 390 x 120 leaves Cancel at 159 to 191, out of sight.
- With the change, no scrolling where the dialog fits at any text size from 80% to 200%.
- With the browser's own text size at 32 px the buttons are stacked at 640 px too (413 px high in place of 333); the dialog opens at its top there as well.

## Update of the copied code

`libs/ui` is written by the spartan-ng generator. `HlmAlertDialogContent` sets its classes with `classes()`, which merges the classes of its user and lets those win, so `max-h-dvh` and the others do not need a change there.

## The checks

- On the unfixed code 23 of the 31 checks of `e2e/confirm-dialog.spec.ts` fail in one theme (Cancel in view: 23%, 0% and 0%; the dialog ends at 581 in 500 and 300, at 333 in 200). The eight that pass are those that say what stays: where it fits, Escape and the return of the focus, the deletion itself, axe.
- With the change all pass in both themes.
- By hand, with the browser's own text size at 32 px: at 320 x 500, 640 x 200 and 320 x 120 the dialog opens at the title and Tab brings Cancel wholly on screen.
- The first review found that a button with the focus ended 3 to 5 px outside a window of 390 x 400 when the text grew from 100% to 200%: the buttons take 0.15 s to grow, longer than the dialog. The parts of the dialog are observed as well now. The check for it was red on the first version (92% and 95% in view) and is green now.
- The landing pass found two more: a person with a mouse was scrolled to Cancel at every change of size, and the ring around a button was cut off at the edge of the window. Both have a check that was red before (scrolled by 71 px; the button ended at 400 of 400).
