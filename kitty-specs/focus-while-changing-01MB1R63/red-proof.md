# Red proof

Each commit's tests were run on the code just before that commit. Messages are shortened with "…".

## In jsdom

jsdom leaves the focus on a disabled button, which a browser does not. So these tests ask for `disabled` and `aria-disabled` as well as for the focus; the check in Chromium below asks for the focus itself.

### Buttons that hold the focus (T001)

15 fail and 16 pass.

| Test | Message seen |
|---|---|
| The button stays until the answer is in, and a second press sends nothing: Select, Unselect, Exclude, Reactivate, Apply, Save packs, Create activation (7 tests) | expected { disabled: true, ariaDisabled: null } to deeply equal { disabled: false, … } |
| The focus is on "Reactivate" once "Exclude" is done, without a move, and the other three ways (4 tests) | expected 'Answer' to be 'Reactivate directive b' |
| It can be pressed again only once the activation is read again | expected { disabled: false, ariaDisabled: null } to deeply equal { disabled: false, … } |
| "Delete" for an activation that only the list knows: again only once the list is read again | expected { disabled: false, ariaDisabled: null } to deeply equal { disabled: false, … } |
| "Save packs" keeps the focus when there is nothing left to save | expected { disabled: true, ariaDisabled: null } to deeply equal … |
| "Delete" has the focus again when its confirmation closes, and opens no second one | expected { disabled: true, ariaDisabled: null } to deeply equal … |

'Answer' is the name of the section, which took the focus when the button went.

Guards: after a refusal and after no answer the button can be pressed again (14 tests), "Apply" after it is done, and the buttons can be pressed while the person reads again after a change. The 13 tests of the directive itself (`hold-focus.spec.ts`) have no code before it; the breaks below show what they notice.

### A row leaves the list (T002)

6 fail and 33 pass.

| Test | Message seen |
|---|---|
| The focus goes to the artefact that took the place of the row | expected 'Answer' to be 'c' |
| That artefact has no page of its own: the focus stays in its row | expected undefined to be &lt;tr&gt; |
| It goes to the new last row when the last one left | expected [ 'Exclude directive c', 'Answer' ] to deeply equal [ 'Exclude directive c', 'b' ] |
| A key that is still held down, with Shift or without, does not follow the link | expected true to be false |
| The buttons go and the row stays: to the link of the row | expected 'Answer' to be 'b' |
| The row moves: the focus stays on its button | expected false to be true (its row does not have the focus) |

Guards: no row is left, so the section takes the focus, once; focus that the person moved stays.

### The notice (T003)

3 fail and 41 pass.

| Test | Message seen |
|---|---|
| "Dismiss" after a done and after a refused change: to the chosen tab (2 tests) | expected [ 'Dismiss' ] to deeply equal [ 'Dismiss', 'Packs' ] |
| "Read it again" after a stale revision: to the chosen tab | expected [ 'Read it again' ] to deeply equal [ 'Read it again', 'Packs' ] |

Guards: focus elsewhere stays, and the tab does not take focus that nothing had.

## In Chromium

`research/browser-checks.patch` adds the check to a copy that includes the runner of `claude/15-axe-checks`. It puts a Charter behind the page that answers when it is told to, presses keys, and asks where the focus is two frames later.

| Code | Theme | Result |
|---|---|---|
| not repaired | light and dark | 25 of 26 fail in each |
| repaired | light and dark | 52 of 52 pass |
| repaired, with the other open branches and all their checks | light and dark | see `landing-review.md` |

The one that passes on the code that is not repaired is a guard: Enter held with Shift. Today the lost focus prevents that fault. Three reviews found cases that the check did not have at first. They were red on the code of that moment: the space bar held across the answer, with and without Shift, and Enter held with Shift (3); a row that moves before the activation is read (1); and a mouse button that goes down while Charter is asked and up after the answer, also on a scrolled page (2). The same with a finger passed before that repair too, and guards it. jsdom does not show the row that moves, so only this check notices when that part is broken.

In each theme, 24 of the 25 fail with "expect(locator).toBeFocused() failed … Received: inactive", at the pressed button or at what should take its place. "Create activation" fails with "expect(locator).toHaveAttribute(expected) failed", as nothing said that it is unavailable.

One run of the repaired code failed for "Create activation" in the light theme. The check asked for the focus before the browser had drawn the button as available, and a disabled button does not take it. Forcing that order gave the same message; the check now waits for the button.

axe finds no fault in the page while a change is awaited, in both themes.

## Breaks

Each part of the repair was broken alone, and the whole web suite was run (288 tests; 291 for the three about the start of a press).

| Break | Tests that fail |
|---|---|
| native disabled while it has the focus | 14 |
| never natively disabled | 17 |
| no aria-disabled | 14 |
| a press while unavailable is sent | 4 |
| a held Enter presses on | 2 |
| a held Enter presses on with Shift | 2 |
| Space released late presses | 2 |
| Space held across the answer presses | 2 |
| Space never presses | 2 |
| a press that began too early counts | 1 |
| an early press also blocks the next key | 1 |
| the start of a press is prevented | 1 |
| a dialog takes the focus for good | 3 |
| another window takes the focus for good | 1 |
| no hand-over in the list | 6 |
| a moved row loses its button | 1 |
| the last row has no follower | 1 |
| the same row is not looked for | 1 |
| focus moved elsewhere is taken | 23 |
| a held key follows the link | 1 |
| a change before the page has read again | 2 |
| locked during every read | 3 |
| locked during every read after a change | 1 |
| delete does not wait for the list | 1 |
| Dismiss loses the focus | 3 |
| Read it again loses the focus | 1 |
| the notice takes focus from elsewhere | 1 |
| the notice takes focus nobody had | 1 |

The first round, before the review of the package, found three breaks that no test noticed: a row that moves, "Delete" by the list, and a notice closed while nothing has the focus. Their tests came then, in a commit of their own on the mission branch; the pull request branch has each with the code it covers.

## With the repair

The review of the package found that a space bar held across the answer still pressed, and that Shift passed both guards for held keys. 4 tests failed on the code before that repair (expected true to be false).

The rows in the tests carry the links that Charter gives them, so that the tests also hold with `claude/readable-links`.

Each commit alone:

| Commit | Web UI tests | Host tests | Build |
|---|---|---|---|
| Buttons | 275 pass | 20 pass | no warning |
| List | 283 pass | 20 pass | no warning |
| Notice | 288 pass | 20 pass | no warning |
| The start of a press | 291 pass | 20 pass | no warning |

The host is not changed by any commit. Before the repair the suite had 234 tests.
