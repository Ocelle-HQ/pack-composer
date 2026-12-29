# Red proof of WP01

17 tests in `pages/late-answers.spec.ts` and 3 in `pages/late-create.spec.ts`. The messages are copied from the runs; `…` is the runner's own shortening.

## On the unfixed code

Base `62a703e`. 16 of the 20 failed and 4 passed.

| Tests | Message |
|---|---|
| is not told on the page of another activation, but on its own (4 tests, one for each answer) | `expected 'ActivationstwotwoRevisionsha256:aaaGo…' not to contain 'Delete the activation'` |
| does not take the person away from another activation; from another page; while the page they asked for is still loading | `expected "navigate" to not be called at all, but actually been called 1 times` |
| tells a done change that is no delete on its own page only | `expected 'ActivationstwotwoRevisionsha256:aaaGo…' not to contain ': done'` |
| is told once | `expected 'ActivationsoneoneRevisionsha256:aaaGo…' to contain 'Nothing was written'`: it was told on "two" and so not on "one" |
| leaves the other activation free (2 tests, one for each order) | `expected 'ActivationstwotwoRevisionsha256:aaaGo…' not to contain 'Asking Charter…'` |
| a confirmation that was opened for another activation | `expected <hlm-alert-dialog-content …(5)>…(2)</hlm-alert-dialog-content> to be null` |
| an unread activation: is told when the person is there again | `expected true to be false`: "Delete" of the other one is locked |
| an unread activation: does not take the person away from another page | `expected "navigate" to not be called at all, but actually been called 1 times` |
| a late create: from the page they went to; while the page they asked for is still loading | the same |

Green before the repair too: the three tests of coming back before the answer, and that a person who waits is led to the new activation.

## One break at a time

Each part of the repair was broken alone, and both files run.

| Break | Tests that fail |
|---|---|
| another activation is not noticed | 10: told elsewhere (4), the done delete, the done change, told once, both orders, the unread activation |
| leaving the page is not noticed | the two of a done delete and another page |
| the late answer is dropped | the same 10 as in the first row |
| it is told again each time | is told once |
| one lock for all activations | both orders; the unread activation |
| no lock after the return | is awaited there, and nothing else can be sent for it |
| the lock is never released | both orders; is told there, and the activation is read again |
| `perform()` does not ask | 10: those of the first row without the unread activation, and the done delete and another page |
| `deleteListed()` does not ask | the two of an unread activation |
| the other activation is read again | told elsewhere (4): `expected 2 to be 1` |
| not read again when the person is back | is told there, and the activation is read again: `expected 2 to be 3` |
| never goes to the list | leads to the list when the delete is done |
| the confirmation stays | a confirmation that was opened for another activation |
| a navigation under way is ignored, delete | while the page they asked for is still loading |
| a navigation under way is ignored, create | the same, for a create |
| leaving "New activation" is not noticed | does not take the person away from the page they went to |
| never goes to the new activation | opens when the person has waited for it |

## Whole suites

| State | Web UI tests | Host tests | Build |
|---|---|---|---|
| base `62a703e` | 114 passed | 20 passed | passes, no warning |
| first commit (#58) | 131 passed | 20 passed | passes, no warning |
| second commit (#59) | 134 passed | 20 passed | passes, no warning |
