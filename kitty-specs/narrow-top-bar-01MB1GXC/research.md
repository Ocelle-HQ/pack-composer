# Research

Measured in Chromium on upstream `main` (8d72e3f) with the fixture build of pull request 22.

## The bar

- Needed width: "Charter unavailable" 615 px, "Charter connecting" 607, "Charter connected" 600, "Charter 0.2.0-rc.10" and "Charter refused" 586. In all of these the name is already broken into two lines; with the name on one line the bar needs 723 px. With text at 200% it needs about 1200 px.
- With the change nothing in the bar passes the window from 320 to 1280 px, at 100% and 200%. The bar is 149 px high at 320 px, 113 at 360 and 390, 85 at 600, and 57 from about 700.
- A window of 768 px with a scrollbar leaves 753 px. A limit of 48rem would have freed the bar there; a reviewer found it.
- In a container query `rem` follows the size of the text on the page; in a media query it does not. With text at 200% by style and 1280 px, `(width >= 48rem)` holds and the container query does not.
- `position: fixed` is not used inside the shell; menus and messages are drawn outside it.

## The focus

Elements with the focus under the bar on `main`, walking with Tab and Shift+Tab: at 1280 x 300 on an activation, a pack and Register; at 390 x 500 on Connection and an activation; at 320 x 256 on an activation and Register. None at 390 x 844 and 1280 x 720 with the short fixtures. With the change none in any of these.

## The tabs

- The row of an activation needs 381 px and starts at 16. With the bar repaired it alone makes the page 397 px wide at 320 to 390 px.
- With text at 200% the rows of a pack and of Register do not fit 320 px either.

## The wide look

Pictures of an activation, a pack and Register, at 768 and 1280 px and at 1600 px with text at 200%, light and dark, are the same before and after, pixel for pixel.

## Still too wide for another reason

Only with text at 200% on a narrow window: at 390 px Connection needs 555 px, an effective artefact 499, a new activation 403; a pack needs 388. The causes are lists of facts in two columns and the list of packs. Not part of this mission.
