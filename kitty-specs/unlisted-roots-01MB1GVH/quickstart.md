# Quickstart: see it

1. Run a Charter `service-v0.1.0-rc.10` with some packs of Open Packs `v0.4.0` in its configuration root, and Pack Composer's host against it, as the README says.
2. Create an activation over `writing` and `foundation` and open it. On the tab "Packs", tick `python`.
3. Move the folder `packs/writing` out of Charter's configuration root and press "Read again": Charter now refuses the activation itself, so the section shows that refusal and no boxes. This is the usual case. Move the folder back and press "Read again": `python` is still ticked.
4. To see the box: let the offering fail once while the page is opened (the browser's tools can block `/api/charter/offering`), move the folder out, then press "Try again" below "The packs it builds on". `writing` is ticked and marked "not in the offering".
5. Untick `writing` and save: Charter answers that the activation is not at that revision any more, and the page asks to read it again.

Tests: `npm test -- --watch=false` in `web-ui`, `npm test` in `host`.
