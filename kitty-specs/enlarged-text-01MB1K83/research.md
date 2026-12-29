# Research

Measured in Chromium only, on the branch of the mission narrow-top-bar with the fixture build of pull request 22, text at 200% through the root text size. Every page and every tab, with all details open, at nine widths from 320 to 1280 px.

## What is too wide at 200%

| Where | Needs | Too wide at | Cause |
|---|---|---|---|
| Connection | 555 px | 320 to 480 | list of facts in two columns |
| Effective artefact | 499 | 320 to 480 | the same |
| A pack | 388 | 320, 360 | the same |
| An activation, its head | 321 | 320 | the same |
| New activation, and the packs of an activation | 403 | 320 to 390 | name, version and level in one row that does not wrap |
| An activation, Skipped | 368 | 320, 360 | heading and count in one row that does not wrap |
| Register, a pack of your own | 402 | 360, 390 | two buttons in one row that does not wrap |
| An activation, Document | 790 | 640, 768 | two columns by a media query, which does not see enlarged text |
| A refusal with a long code | 324 | 320 | the code does not break |

The list of facts with the result of a registration has the same classes, but only shows after registering.

The tabs of a pack and of Register, named in the research of the mission before, fit since that mission.

At 100% all pages fit with the short names of the fixtures.

## The rule

- The shell is a size container since the mission before. In a container query `rem` follows the text on the page.
- 20rem is 320 px at 100% and 640 px at 200%. So a list that has two columns from 20rem never changes at 100% in a window of 320 px or more.
- `overflow-wrap: anywhere` (`wrap-anywhere`) also lowers the least width of an element. `break-word` does not, so a grid column or a flex item would stay as wide as the longest name. It is inherited, so it can stand on the list or the head.

## Together with the open work

- Tried with every open branch: no conflict, except on the effective artefact page with the branches 5-graph-view and mission-type-page. They change the heading above the list, or its rows, and conflict with each other there. Resolution: take their lines and give the `<dl>` the classes of this mission.
