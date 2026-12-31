# Quickstart: see it

1. Run a Charter `service-v0.1.0-rc.10` with packs of Open Packs `v0.4.0`, and Pack Composer's host against it, as the README says.
2. Create an activation on `cave-kitty` and one on `python`. Take the directories `cave-kitty` and `testing` out of the configuration root's `packs`.
3. Open each activation: the page says that Charter refused to read it, and shows the revision of Charter's list. "Delete" can be used.
4. Delete the first: the page of all activations follows, without it.
5. Open the second twice. Delete it in one tab, then in the other: nothing is deleted, the page says so, and "Read it again" shows that it is gone.

Tests: `npm test -- --watch=false` in `web-ui`, `npm test` in `host`.
