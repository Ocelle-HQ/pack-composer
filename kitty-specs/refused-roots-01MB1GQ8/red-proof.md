# Red proof

Each test in `web-ui/src/app/features/charter/pages/refused-root-packs.spec.ts` was written before the fix and run on the
code without it: 5 fail, 3 pass. The 3 are guards; for a guard, "red on" names the break that was made in the fixed code
to see it fail. Messages are shortened with "…".

| Test | Red on | Message seen |
|---|---|---|
| Not shown as an empty list when only closures are refused | unfixed | expected 'The packs it builds on Changing these…' to contain 'Charter refuses 1 pack closure' |
| Offered below the refused closures | unfixed | the same |
| Called none for `packs: []`, with and without `refusedClosures` (2 tests) | unfixed | expected '…' to contain 'Charter holds no packs to build on ye…' |
| A refusal to read the offering is named | unfixed | expected '…' to contain 'Charter refused to read the offering' |
| guard: no word of refusal when Charter refuses none | break: refused closures always shown | expected <app-refused-closures …> to be null |
| guard: a pack without a box is kept by a save, refused or not in the offering (2 tests) | break: the chooser forgets packs that are not on offer | expected [ [ 'my-project', …(2) ] ] to deeply equal [ [ 'my-project', …(2) ] ] |
| the same | break: the save forgets what the document said of a kept pack | the same |

Two further breaks of the fix, each caught by the first test:

| Break | Message seen |
|---|---|
| the chooser is shown without packs | expected [ …(1) ] to deeply equal [] |
| "empty" is judged by the packs alone | expected '…' to contain 'Charter refuses 1 pack closure' |

The merged tree of the open branches showed one fault in the test data: Charter answers the root of a refused closure as
plain text, and an open branch types it so. Corrected.

## The level of the heading, added by the landing pass

`web-ui/src/app/features/charter/organisms/refused-closures.spec.ts`, and an assertion in the test of the refused closures above the packs.

| Test | Red on | Message seen |
|---|---|---|
| The heading is an `h3` when level 3 is given | the part without the level | expected [ 'H2' ] to deeply equal [ 'H3' ] |
| On the Packs tab it is an `h3` | the page without the level | expected <h2 …(2)></h2> to be null |
| guard: it is an `h2` otherwise | break: 3 unless told otherwise | expected [ 'H3' ] to deeply equal [ 'H2' ] |

## In all

With the fix: 87 web UI tests (77 before), 20 host tests and the production build pass, without a budget warning.
