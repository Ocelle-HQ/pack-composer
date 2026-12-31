# With the other open work

A local merge of `main` (`a530d1b7`), `claude/charter-0-3-0` (`cd951168`), `claude/round-2-77` (`1dd0f8f2`) and this branch. It was not pushed for merging, only to run the checks.

## One conflict

- `docs/architecture.md`, two places. In the table of layers, take the `ui/` row of round 2 and the data-access, state and draft rows of this branch. In "What is deliberately not here", keep the points of round 2 and put this branch's "No pack-source repository…" in place of "No pack-source authoring."

## The top bar

Round 2 checks the links of the bar by name. `top-bar-after-round-2.patch` adds "Drafts" to that list, and its page to the pages in a narrow window. It applies once both are in.
