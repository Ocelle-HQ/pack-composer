# Red proof of WP01

All in `pages/delete-unreadable.spec.ts`, 37 tests. The messages are copied from the runs; `…` is the runner's own shortening.

## On the unfixed code

Three tests call `deleteListed`, which is not there on the unfixed code, so the file does not compile with them; they were left out of this run. Of the other 34, 26 failed and 8 passed.

| Tests | Message |
|---|---|
| shows the revision and offers to delete (5 tests, one for each refusal) | `expected 'Activationsmy-projectmy-projectRead a…' to contain 'sha256:5555…'` |
| the 11 tests that press "Delete" first | `expected true to be false`: the button is disabled, which is the reported fault |
| asks for the list once | `expected [] to have a length of 1 but got +0` |
| offers no other change | `expected true to be false`: it first asks that "Delete" can be used |
| says so when … (5 tests) | `expected '…' to contain 'gives no revision for it'`, `'Charter\'s list does not hold it'`, `'Charter refused to list the activatio…'`, `'Charter is unavailable'` |
| says that it stays stored | `expected '…' to contain 'It stays stored as it is.'` |
| is announced in short (2 tests) | `expected '' to be 'This activation can be deleted.'`, `expected '' to be 'This activation cannot be deleted her…'` |

Green before the repair too: the path is not offered for `401`, `403`, `404`, `503` and an unavailable Charter; a readable activation is deleted as before and nothing is announced for it; and an activation Charter reads again is an ordinary one.

## One break at a time

Many tests are red on the unfixed code for the same reason. So each part of the repair was broken alone, and the whole file run.

| Break | Tests that fail | Message of the first |
|---|---|---|
| the path also for every refusal of `400` and more | `401`, `403`, `404`, `503`; shows that it is gone | `expected [ { method: 'activations', args: [] } ] to deeply equal []` |
| the path also while Charter is unavailable | Charter is unavailable | the same |
| a list of Charter's codes in place of the status | the code Charter does not have | `expected '…' to contain 'sha256:5555…'` |
| without `422` | `422` | the same |
| the list asked always | the 5 of "is not offered" and the readable activation | `expected [ { method: 'activations', args: [] } ] to deeply equal []` |
| the id is no signal of its own | asks for the list once; reads again when asked; answer never came; answer is a `500` | `expected '…' to contain 'sha256:5555…'` |
| the revision of the list taken as the entity tag of every write | offers no other change | `expected [ 'Select', 'Exclude' ] to deeply equal []` |
| the revision read when confirmed | keeps to the revision the confirmation showed | `expected [ [ 'my-project', …(1) ] ] to deeply equal [ [ 'my-project', …(1) ] ]` |
| the confirmation never closed by the page | the address moved on; takes the confirmation back | `expected <hlm-alert-dialog-content …(5)>…(2)</hlm-alert-dialog-content> to be null` |
| the confirmation stays when Charter reads the activation after all | takes the confirmation back | `expected <hlm-alert-dialog-content …(5)>…(2)</hlm-alert-dialog-content> to be null` |
| the target compared with the address only, not with the activation that is unread | the same | `expected { kind: 'changed', …(4) } to be null` |
| the target's activation not compared before | a target that names another activation; takes the confirmation back | `expected [ Array(1) ] to deeply equal []` |
| the target's activation not compared after | the answer comes late, refused and done | `expected 'ActivationsanotheranotherRead againDe…' not to contain 'Delete the activation'` |
| a second delete not held back in the state while the first is awaited | asked for once | `expected "deleteActivation" to be called 1 times, but got 2 times` |
| "Delete" not disabled while the first is awaited | the same | `expected false to be true` |
| the words of today for a `412` | says so, and reads again when asked | `expected '…' to contain 'The activation is no longer at the re…'` |
| a second delete after a `412` | the same; shows that it is gone | `expected [ { …(2) }, { …(2) } ] to have a length of 1 but got 2` |
| the list not read again | 5 tests that read again | `expected [ { method: 'activations', args: [] } ] to have a length of 2 but got 1` |
| nothing read again after an unsure answer | answer never came; answer is a `500` | the same |
| the revision without quotes | deletes once, at that revision; keeps to the revision | `expected [ [ 'my-project', …(1) ] ] to deeply equal [ [ 'my-project', …(1) ] ]` |
| cancelling deletes | sends nothing when the person cancels | `expected [ Array(1) ] to deeply equal []` |
| `unreadable` taken for "not in the list" | its document does not decode; it stays stored | `expected '…' to contain 'gives no revision for it'` |
| the announcement made always | not for a readable activation | `expected 'This activation cannot be deleted her…' to be ''` |
| other words for a readable activation | the readable activation | `expected 'Delete activation my-project?Charter …' to contain 'Charter removes the stored activation…'` |

## Not seen by these tests

jsdom lays nothing out. In Chromium the revision was wider than the confirmation: 499 pixels in 384. With the description breaking anywhere it is 384 in 384, and 320 in 320 on a narrow screen.

## Whole suites

| State | Web UI tests | Host tests | Build |
|---|---|---|---|
| before | 77 passed | 20 passed | passes, no warning |
| with the repair | 114 passed | 20 passed | passes, no warning |
