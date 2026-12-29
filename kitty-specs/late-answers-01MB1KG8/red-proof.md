# Red proof of WP01

21 tests in `pages/late-answers.spec.ts` and 6 in `pages/late-create.spec.ts`. The messages are copied from the runs; `…` is the runner's own shortening.

## On the unfixed code

Base `62a703e`. 22 of the 27 failed and 5 passed.

| Tests | Message |
|---|---|
| is not told on the page of another activation, but on its own (4 tests, one for each answer) | `expected 'ActivationstwotwoRevisionsha256:aaaGo…' not to contain 'Delete the activation'` |
| does not take the person away from another activation; before the page has drawn it; from another page; while the page they asked for is still loading | `expected "navigate" to not be called at all, but actually been called 1 times` |
| tells a done change that is no delete on its own page only | `expected 'ActivationstwotwoRevisionsha256:aaaGo…' not to contain ': done'` |
| is told once | `expected 'ActivationsoneoneRevisionsha256:aaaGo…' to contain 'Nothing was written'`: it was told on "two" and so not on "one" |
| leaves the other activation free (2 tests, one for each order) | `expected 'ActivationstwotwoRevisionsha256:aaaGo…' not to contain 'Asking Charter…'` |
| is kept for each activation, whichever the person visits first; is awaited there, and nothing else can be sent for it | `expected true to be false`: "two" is locked, so it cannot be asked about |
| a confirmation that was opened for another activation | `expected <hlm-alert-dialog-content …(5)>…(2)</hlm-alert-dialog-content> to be null` |
| an unread activation: leaves the other one free | `expected true to be false` |
| an unread activation: is told when the person is there again | `expected 'ActivationsoneoneRevisionsha256:aaaGo…' to contain 'Nothing was deleted'` |
| an unread activation: does not take the person away from another page | `expected "navigate" to not be called at all, but actually been called 1 times` |
| a late create: from the page they went to; while the page they asked for is still loading | the same |
| a late create: opens after all when the page they asked for cannot be loaded | the same: it was called too early |
| a late create: is not created a second time | `expected undefined to be true`: the page was no longer there |

Green before the repair too: three of the four tests of coming back before the answer, that a person who waits is led to the new activation, and that a new activation's page that does not open is tried once.

## One break at a time

Each part of the repair was broken alone, and both files run.

| Break | Tests that fail |
|---|---|
| another activation is not noticed | 11: told elsewhere (4), the done delete, the done change, told once, both orders, kept for each activation, the unread activation |
| leaving the page is not noticed | the two of a done delete and another page |
| the late answer is dropped | the same 11 as in the first row |
| it is told again each time | is told once |
| the first kept answer is told, whatever its id | is kept for each activation |
| only the last answer is kept | is kept for each activation |
| one lock for all activations | both orders; is kept for each activation; is awaited there; the unread activation leaves the other one free |
| only the newest lock is remembered | one of the two orders; is awaited there, and nothing else can be sent for it |
| no lock after the return | is awaited there, and nothing else can be sent for it |
| the lock is never released | told elsewhere (4); both orders; is told there, and the activation is read again |
| it is released only while its activation is shown, `perform()` | told elsewhere (4): "one" stays locked |
| the same in `deleteListed()` | the unread activation is told when the person is there again |
| `perform()` sends a second change while the first is awaited | is awaited there, and nothing else can be sent for it |
| `perform()` does not ask | 11: those of the first row without the unread activation, and the done delete and another page |
| `deleteListed()` does not ask | the unread activation: told on return; another page |
| the other activation is read again | told elsewhere (4): `expected 2 to be 1` |
| not read again when the person is back | is told there, and the activation is read again |
| read again after every answer | is told there without another read |
| never goes to the list | leads to the list when the delete is done |
| the page does not ask the address after a done delete | before the page has drawn the other activation |
| the confirmation stays | a confirmation that was opened for another activation |
| a navigation under way is ignored, delete | while the page they asked for is still loading |
| a navigation under way is ignored, create | while the page they asked for is still loading; not created a second time; opens after all |
| it goes to the new activation from anywhere | does not take the person away; while the page they asked for is still loading; not created a second time; opens after all |
| a created activation is forgotten when a navigation is under way | not created a second time; opens after all |
| never goes to the new activation | opens when the person has waited for it; opens after all |
| "Create activation" can be pressed while the page waits to go on | not created a second time |
| the page does not forget the created activation before it goes on | is tried once: it tries without end, and the test times out |
| the page stays locked after it has tried to go on | is tried once, and then the page is free again |

Every break makes a test fail.

## Whole suites

The commits are those of the pull request's branch, where each repair is folded with all its tests.

| State | Web UI tests | Host tests | Build |
|---|---|---|---|
| base `62a703e` | 114 passed | 20 passed | passes, no warning |
| first commit (#58) | 135 passed | 20 passed | passes, no warning |
| second commit (#59) | 141 passed | 20 passed | passes, no warning |
