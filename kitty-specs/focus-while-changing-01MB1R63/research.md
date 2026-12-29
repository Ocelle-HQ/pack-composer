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

Chromium presses a focused button again for each repeated `keydown` of Enter. With the button staying, each answer would let the next press through. `preventDefault()` on the repeated `keydown` stops that. The space bar presses when it is released, so it does not repeat.

## R7 - Register

Checked in Chromium on `claude/mission-8-parent-packs`: after "Preview" and "Register" in the index and "Preview" in the form, the focus goes to the heading of the registration, while it is awaited and after a refusal. That page disables its fields and moves the focus itself, so nothing is lost there.
