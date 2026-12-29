# Quickstart: One revision after a filter

From `web-ui/`, after `npm ci`: `npm test -- --watch=false` and `npm run build`. From `host/`: `npm test`.

By hand: open a pack. Register a newer version of it elsewhere. Choose a kind: the note appears between the filter and the list. Press its "Read again": facts and list show the new revision, and the note is gone. Do the same with a newer version of another pack: nothing is said.

On an activation: tick another pack under "Packs" and do not save. Change the activation elsewhere, then choose a kind or a state: the note appears, and the choice is still there.
