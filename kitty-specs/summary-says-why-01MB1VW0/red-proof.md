# The tests fail without the change

The 23 tests of `activation-facts.spec.ts` were run on the code of b71230f, before this change.

Two lines of the last test ask `ActivationState` for `facts`, which does not exist there, so the file does not compile on
that code as it is. For this run only, one line gave the old value that name: `readonly facts = this.summary.view;`.
Nothing else of the old code was touched.

**21 failed, 2 passed.**

| Test | What it said on the old code |
|---|---|
| Refused or unavailable, on opening and after "Read again" (4) | expected 'my-projectRead againDelete' to contain 'Charter refused to read the revision,…' / 'Charter is unavailable.' |
| The reason, the button and the focus stay while they are read again | Try again: expected undefined to be defined |
| They say that they are being read, the first time | expected null not to be null |
| The whole activation fails for the same reason (2) | expected undefined to be 'The revision, the governance fingerpr…' |
| The activation fails for another reason; the same and different reasons (6) | expected 'my-projectRead againDelete' to contain 'It needs activation:effective.' / 'The local host did not answer.' / 'No token.' / 'The Document section says why.' |
| The focus when the next answer leaves the reason to the sections | Try again: expected undefined to be defined |
| No reason that is taken back when the activation is answered last | expected null not to be null |
| The top no longer points to the Document section when that no longer says why (2) | the facts are not said to be read, or a reason is missing: expected null not to be null |
| A new reason at once where an old one stands | expected 'my-projectRead againDelete' to contain 'Charter is unavailable.' |
| They stay when they fail before the activation is answered | expected 'my-projectRead againDelete' to contain 'sha256:fff' |
| They are never those of another activation | expected { status: 'unavailable', … } to deeply equal { status: 'loading' } |

The last one is about the new rule that a failure waits for the activation. The old code did not show facts of another
activation either.

Two pass on the old code as well. They guard what must stay as it is, and each fails when its part of the change is
broken:

- the page does not move by a note while the facts are there and are read again (broken by passing `refreshing` on);
- no note at the top when only the Document section is read again (broken by always setting `refreshing`).

## Each part of the change but one is held by a test

21 changes were made to the finished code, one at a time. Each made at least one of these tests fail: among them no
waiting for the activation, no comparing of the reasons, comparing the address of the read as well, "Try again" that
reads everything again, no line that points to the Document section, that line kept although it is no longer true, the counts taken from the summary again.

The reviewer found the part that is not: the layout class that keeps the buttons beside a long reason. These tests run
without a layout, so it was checked in Chromium.

## A test that changed after the landing pass

One guard was "do not show an old reason when the facts are answered last after an outage". It asserted that the top does
not change before the facts are answered. But by then the Document section shows the activation again, so the top pointed
to a reason that is not there: the test held a mistake. Its two successors still assert all that was right in it: the old
reason does not appear at the top while the facts are awaited, nothing changes before the activation is answered, and what
comes last is shown. They assert "Loading" where the untrue words stood, and they look at a second case, the Document
section refused for another reason. So nothing is checked less than before.

On the code before that repair, these four failed and the other 19 passed:

| Test | What it said |
|---|---|
| The top no longer points to the Document section (2) | expected null not to be null |
| Facts whose own read has failed say that it is not settled | expected 'my-projectRevisionsha256:aaaGovernanc…' to contain 'Reading Charter again…' |
| A new reason at once where an old one stands | expected 'my-projectThe revision, the governanc…' to contain 'Charter is unavailable.' |
