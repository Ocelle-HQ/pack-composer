# Research

Measured in Chromium on upstream `main` (8d72e3f) with the fixture build of pull request 22.

- Needed width of the bar: "Charter unavailable" 615 px, "Charter connecting" 607, "Charter connected" 600, "Charter 0.2.0-rc.10" and "Charter refused" 586. In all of these the name is already broken into two lines; with the name on one line the bar needs about 700 px.
- With text at 200% it needs about 1200 px.
- With the change nothing in the bar passes the window at 320, 360, 390, 600, 640, 672, 700, 768 and 1280 px, at 100% and 200%. The bar is 149 px high at 320 px, 113 at 360 and 390, 85 at 600, and 57 from 700.
- Pictures of a page at 768, 900, 1280 and 1600 px, light and dark, are the same before and after, pixel for pixel.
- Focus under the bar at 390 x 500 and 320 x 256: found on `main`, none with the change. At 1280 x 300 it is found with and without the change, because the bar there is the same. Reported as a bug of its own.
- Still too wide for another reason: the row of tabs on the activation page (397 px at 320 to 390 px). At 320 px with text at 200%, also the lists of facts on the connection, pack and effective artefact pages, and the list of packs on the page for a new activation. Not part of this mission.
- `position: fixed` is not used inside the shell; menus and messages are drawn outside it. So a container on the shell moves nothing.
