# The tests fail without the change

The 21 tests of `activation-facts.spec.ts` were run on the code of b71230f, before this change.

Two lines of the last test ask `ActivationState` for `facts`, which does not exist there, so the file does not compile on
that code as it is. For this run only, one line gave the old value that name: `readonly facts = this.summary.view;`.
Nothing else of the old code was touched.

**18 failed, 3 passed.**

| Test | What it said on the old code |
|---|---|
| Refused or unavailable, on opening and after "Read again" (4) | expected 'my-projectRead againDelete' to contain 'Charter refused to read the revision,…' / 'Charter is unavailable.' |
| The reason, the button and the focus stay while they are read again | Try again: expected undefined to be defined |
| They say that they are being read, the first time | expected null not to be null |
| The whole activation fails for the same reason (2) | expected undefined to be 'The revision, the governance fingerpr…' |
| The activation fails for another reason; the same and different reasons (6) | expected 'my-projectRead againDelete' to contain 'It needs activation:effective.' / 'The local host did not answer.' / 'No token.' / 'The Document section says why.' |
| The focus when the next answer leaves the reason to the sections | Try again: expected undefined to be defined |
| No reason that is taken back when the activation is answered last | expected null not to be null |
| They stay when they fail before the activation was ever answered | expected 'my-projectRead againDelete' to contain 'sha256:fff' |
| They are never those of another activation | expected { status: 'unavailable', … } to deeply equal { status: 'loading' } |

The last one is about the new rule that a failure waits for the activation. The old code did not show facts of another
activation either.

Three pass on the old code as well. They guard what must stay as it is, and each fails when its part of the change is
broken:

- the page does not move by a note while the facts are there and are read again (broken by passing `refreshing` on);
- no old reason when the facts are answered last after an outage (broken by not waiting for them);
- no note at the top when only the Document section is read again (broken by always setting `refreshing`).

## Each part of the change but one is held by a test

17 changes were made to the finished code, one at a time. Each made at least one of these tests fail: among them no
waiting for the activation, no comparing of the reasons, comparing the address of the read as well, "Try again" that
reads everything again, no line that points to the Document section, the counts taken from the summary again.

The reviewer found the part that is not: the layout class that keeps the buttons beside a long reason. These tests run
without a layout, so it was checked in Chromium.
