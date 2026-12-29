# Pictures for the choice of direction

Screenshots of a throwaway prototype, taken 2026-12-29 at twice the pixel density. The prototype ran in the product as it is with the open branches merged, against Charter `service-v0.1.0-rc.10` with the 19 packs of Open Packs v0.4.0. Every name, number and relation is Charter's answer. The prototype is not in this repository.

## A. One artefact and what it relates to (recommended)

What points at the chosen artefact stands on the left, what it points at on the right, each group under Charter's own word. Choosing a neighbour puts it in the middle. It reads the same at every size, because it always shows one node's surroundings.

| Picture | Shows |
|---|---|
| [a-one-artefact, light](a-one-artefact-light.png), [dark](a-one-artefact-dark.png) | `DIRECTIVE_034` among 175 nodes, with 27 relations: more than nine in ten nodes have |
| [a-tension, light](a-tension-light.png), [dark](a-tension-dark.png) | a tension with its reason and the directive that reconciles it, among 762 nodes |
| [a-long-group, light](a-long-group-light.png), [dark](a-long-group-dark.png) | a mission step with 30 relations of one kind, cut to 12 |
| [a-start-list, light](a-start-list-light.png), [dark](a-start-list-dark.png) | where a person starts without an artefact in mind |
| [a-way-in](a-way-in-light.png) | the button on an artefact's page |
| [a-narrow](a-narrow-light.png) | 390 pixels wide: the same lists in one column, without lines |
| [a-not-listed](a-not-listed-light.png), [a-refused](a-refused-light.png) | an artefact the graph does not list; an activation Charter does not know |

## B. The whole activation as one map

Every node at once, its kind as a shape, with a list beside it for the chosen node.

| Picture | Shows |
|---|---|
| [b-whole-activation-175](b-whole-activation-175-light.png) | an activation with one profile selected with cascade |
| [b-whole-activation-762](b-whole-activation-762-light.png) | everything selected |

It gives an impression of the whole, and nothing that can be read: 97 % of the names overlap at 175 nodes. The part a person can use is the list on the right, which is direction A without its layout. It needs a layout library, and a second, complete text version for keyboard and screen reader.

## C. The packs and their dependencies (recommended together with A)

The offering as a picture, beside the list it has today. It answers "what builds on this pack?", which no page answers now.

| Picture | Shows |
|---|---|
| [c-packs, light](c-packs-light.png), [dark](c-packs-dark.png) | all 19 packs and 41 dependencies |
| [c-packs-chosen, light](c-packs-chosen-light.png), [dark](c-packs-chosen-dark.png) | one pack chosen, both directions named below |

A smaller way to answer the same question is a column "Needed by" in the list, without a picture.

## What the prototype does not do

- In B, zoom and drag are described on the page but not built. In A, "Show all" in the start list is not built.
- The heading takes no focus, and Back does not restore it.
- It does not read the replaced versions and does not compare the governance fingerprint.
- Loading, empty and unavailable are not pictured: they are the product's existing frame, unchanged.

## What was checked on it

- axe: 0 violations on A (one artefact, tension, start list), B and C, in light and dark. axe does not judge whether a drawing can be used without seeing it.
- Contrast of lines with the page behind them: A 6.5:1 light and 7.9:1 dark; C 3.8:1 light and 4.2:1 dark. In C, lines that do not belong to the chosen pack are toned down to 1.3:1 and 1.5:1 on purpose; the chosen pack's dependencies are in words below.
- Choosing a neighbour among 762 nodes: 13 to 32 ms, and no second read of the graph.
- Not checked: a screen reader, a walk by keyboard alone, Firefox and Safari.

The pictures were reduced to 256 colours to keep them small.
