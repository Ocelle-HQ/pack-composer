# Pictures of the three directions

The example is `event-driven` from Open Packs v0.4.0, which builds on five packs. Charter already holds `foundation`; five packs are sent.

They were drawn with a throwaway prototype on top of the registration display work, in Pack Composer's own look, 1280 px wide at double resolution. The prototype is not in the repository. Its answers from Charter are stand-ins: the sentences of refusals are ones Charter rc.10 really gave, but the refusal halfway did not happen to `refactoring` for real.

## A: one agreed list (recommended)

One press shows all missing packs in order, one more registers them one after the other. The first that does not succeed ends it.

| Moment | Light | Dark |
|---|---|---|
| Before anything is sent | [light](a-plan-light.png) | [dark](a-plan-dark.png) |
| The middle | [light](a-middle-light.png) | [dark](a-middle-dark.png) |
| Refused halfway | [light](a-refused-light.png) | [dark](a-refused-dark.png) |
| The end | [light](a-end-light.png) | [dark](a-end-dark.png) |
| A held pack is at another version (Open Packs v0.6.0) | [light](a-misfit-light.png) | [dark](a-misfit-dark.png) |

Why this one: the order is the tedious part, and it is settled in one look. Everything that will be sent is on screen before the person agrees, and a stopped run leaves only packs that are valid by themselves.

## B: one at a time

The page shows the way and which pack is next. Every pack has its own press. Nothing ever follows by itself, and there is no run to stop; five packs are five presses.

[Before](b-plan-light.png) · [middle](b-middle-light.png) · [refused](b-refused-light.png) · [end](b-end-light.png)

## C: ask Charter first

Charter is asked to try each pack without storing it, and its refusals say what is missing. The list then comes from Charter and not from the index. The price: every archive is fetched twice, and the page has to read pack ids out of a sentence Charter's contract says is only for people.

[Before](c-plan-light.png) · [middle](c-middle-light.png) · [refused](c-refused-light.png) · [end](c-end-light.png)

## A pack of your own (with every direction)

`acme` is not in the index. Charter refuses it and names two descriptor ids; the page says which pack each one is, or that the index does not list it: [light](own-pack-light.png) · [dark](own-pack-dark.png).

## Beside the graph view (issue #5)

The graph shows how the packs Charter **holds** build on each other. This list shows packs the index names and Charter does **not** hold yet. They meet only at the end of a run, where the new packs appear in the graph as in every other view.
