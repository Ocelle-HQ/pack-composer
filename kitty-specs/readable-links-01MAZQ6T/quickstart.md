# Quickstart: see it

1. Run a Charter `service-v0.1.0-rc.10` with the packs of Open Packs `v0.4.0`, and Pack Composer's host against it, as the README says.
2. Create an activation on `general-purpose` and open it. Choose the kind `anti_pattern`: the names are plain text. Choose `directive`: the names are links, and each opens its page.
3. On an anti-pattern, use Select, Unselect, Exclude and Reactivate: Charter takes each of them.
4. Open the pack `foundation` and look at its Kind filter: `anti_pattern`, `template`, `guard`, `lifecycle` and `step_enhancement` are not offered.
5. Choose `glossary` in the Kind filter of the pack and of the activation: the glossaries are listed.

Tests: `npm test -- --watch=false` in `web-ui`, `npm test` in `host`.
