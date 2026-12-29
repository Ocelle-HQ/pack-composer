# Research: Focus while an activation is changed

## R1 - The fault, in Chromium

The page of an activation, the answer held back, "Exclude" focused, Enter: the button gets `disabled`, and within two frames `document.activeElement` is the body. So for Select, Unselect, Reactivate, "Apply …", "Save packs", "Create activation" and, once its confirmation has closed, "Delete". After the answer it is still the body.

jsdom leaves the focus on a disabled button, so there the fault does not show. It does drop the focus of an element that is removed.

## R2 - Two more losses, hidden behind the first

- **Exclude and Reactivate are two buttons** of which the template shows one. The answer replaces the element, and with it the focus. Select and Unselect likewise.
- **"Save packs" has nothing to save** after a done save, so it stays disabled.

## R3 - What the branches below bring

- `claude/mission-focus-after-retry`: the frame around a section takes the focus when an answer removes what had it (`ngOnChanges` before the change is drawn; it acts in the last phase, and only if the focus is then on the body). Its comment leaves room for content that knows a better place.
- `claude/reread-after-change`, inside it: the presets stay on screen while they are read again. Without it "Apply …" is removed after every done change.

## R4 - Tests of open branches

Tests on `claude/16-test-gaps`, `claude/unlisted-roots` and the two branches below ask that a button is `disabled` while Charter is asked, and that the boxes of the packs are. They press by `click()`, which gives no focus. A button that is `disabled` unless it has the focus passes them all unedited.

## R5 - The confirmation

The dialog gives the focus back when it is destroyed, which is after the request was sent. "Delete" must be able to take it then. When the dialog opens, the `blur` of "Delete" names an element inside the overlay as `relatedTarget`.

When the person changes to another window, the button gets `blur` too, but stays the document's `activeElement`.

## R6 - A held key

Chromium presses a focused button again for each repeated `keydown` of Enter. With the button staying, each answer would let the next press through. `preventDefault()` on the repeated `keydown` stops that. The space bar presses when it is released; pressed while Charter is asked and released after the answer it would press the new button. `preventDefault()` on its `keydown` while the button is unavailable stops that, and on each repeated one, as the first repeat after the answer would arm the button again. Angular's `keydown.enter` and `keydown.space` do not match with Shift, with which a browser presses too, so the directive looks at the key itself.

## R7 - Register

Checked in Chromium on `claude/mission-8-parent-packs`: after "Preview" and "Register" in the index and "Preview" in the form, the focus goes to the heading of the registration, while it is awaited and after a refusal. That page disables its fields and moves the focus itself, so nothing is lost there. Its own notice, after a stale revision, keeps its "Read it again" and the focus on it.

## R8 - Between the answer and the next read

After a done change the page reads the activation again. Until that is in, it shows the old document with the old entity tag. A press in between sent the same change again with a revision already used up, which Charter answers with 412. Today only the mouse reaches this; with the focus kept, Enter would.

A base test (`pages/change-while-reading.spec.ts`) asks that a change is possible while the person's own "Read again" is under way. So not every reading blocks the buttons, only one that follows a change.

## R9 - What the reviews of spec and plan found

| Finding | Outcome |
|---|---|
| A second press before the activation is read again sends the change twice (both reviewers, run) | repaired in the state, R8 |
| The space bar released after the answer sends the opposite change (run) | repaired |
| On a narrow screen the focus lands out of sight (run) | repaired: the table scrolls to it |
| A row that moves while Charter is asked: the focus goes to the section (run) | repaired: it goes to the row |
| Three parts to wire at each button, one of them easily forgotten | the directive sets `disabled` itself |
| Half opacity takes the focus ring below 3:1 | 60 percent while the button has the focus |
| "Dismiss" and "Read it again" lose the focus (run) | taken in, #66 |
| A row from "Load more" is gone after a change (run) | not part of this: open-kitty/pack-composer#72, and named in the edge cases |
| On `claude/readable-links` some names are no links, so the focus goes to the link of the pack | named in the plan for whoever merges second |
| SC-001, SC-002, the second known limit and the conflicts with open branches | corrected |

## R10 - What the review of the package found

| Finding | Outcome |
|---|---|
| A space bar held across the answer sends another change: its first repeat arms the button again (run) | repaired: repeats are ignored; tests |
| With Shift, both guards for held keys are passed (run) | repaired: the key itself is looked at; tests |
| An older notice that the next answer replaces takes the focus with it | a known limit, named in the plan |
| No test notices when every "Read again" after a first change blocks the buttons | a test |
| "Every other button is disabled meanwhile" and a comment in the state were not exact | corrected |

The landing review is in `landing-review.md`.

## R11 - What the orchestrator's landing review found

| Finding | Outcome |
|---|---|
| A mouse button that goes down on the button while Charter is asked and up after the answer sends the opposite change (run). New with this mission: before, the button was replaced | repaired: the directive remembers where the press began; tests |
| The plan named that case without saying what it can do | the case is gone from the known limits |
| While the read after a change hangs, the buttons stay unavailable, also after "Read again" | a known limit, named in the plan |
| In a low window a line above the list moves the button | a known limit, named in the plan |

A listener whose expression gives `false` makes Angular prevent the event. The first form of the repair did that, and a click no longer gave the button the focus. Only the check in Chromium noticed; a unit test asks for it now.
