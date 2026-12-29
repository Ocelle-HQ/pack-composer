# Research: Refused packs on the Packs tab

Checked on upstream `main` at `8d72e3f`.

## The defect is real

`activation.page.ts` gives `app-pack-chooser` only `packs` of the offering. `offering` in `ActivationState` has no rule for empty, so the frame shows its content for every answer. With only refused closures that is the legend "Build on" and a disabled button. `refusedClosures` is read by the Offering page alone. The open change `claude/explorer-fixes` repairs "New activation" and does not touch this section or this state.

## A root pack without a box

Tried on the page with fixture answers: the document names `gone` and `foundation`, the offering lists `foundation` and `python`.

| Step | Shown | Would be sent |
|---|---|---|
| Open | boxes for `foundation` and `python`; nothing of `gone` | nothing, the button is off |
| Tick `python` | "3 pack(s) chosen", two boxes ticked | `gone`, `foundation`, `python` |
| Untick both | "1 pack(s) chosen", no box ticked | `gone` |

So a save never drops such a pack; it keeps its place and what the document says of it (`ordered()` in `pack-chooser.ts` starts from the stored packs, `withPacks()` in `activation-editor.ts` keeps their entries). But it is sent without being shown there, and it cannot be taken out. Reported as a bug of its own.

## Where the open branches touch the same files

- `activation.page.ts`: `explorer-fixes` in the Effective tab, `filter-and-dot-ids` in its filters, `5-graph-view` in the imports and the header. None in the Packs tab.
- `activation.state.ts`: `explorer-fixes`, `filter-and-dot-ids`, `readable-links` and `5-graph-view`, none at `offering`.
- `docs/architecture.md`: none inside the rule "Writes are intentions".
- `pack-chooser.spec.ts` of `16-test-gaps` pins that a stored pack the offering does not list keeps its place.

## Found nearby, not in this mission

Older than this change, and reported to the orchestrator.

1. The chooser hides root packs that are not on offer (above).
2. "Read again" on an activation does not read the offering again: `reloadAll()` leaves it out.

## Not known

- Whether a running Charter accepts a document that names a pack it refuses or does not hold.

## Review of the spec, the plan and the tasks

One fresh reviewer, who built the planned change and its tests on a copy. Nothing blocks.

| Finding | Outcome |
|---|---|
| No planned test fails when the refused closures are always shown, as "0 pack closures" on every ordinary activation | checked in the guard whose offering has packs and refuses nothing; the break is in the red proof |
