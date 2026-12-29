# Landing pass

Two fresh reviewers read the whole change as a maintainer would: one the code, one this record and the wording. Both say
that it can be merged. The reviewer of the work package had approved it before.

| Finding | From | Outcome |
|---|---|---|
| After a refusal "Read it again" (these facts) stands beside "Read again" (the page), and in a narrow window right above it | both | the button is named "Read these again" |
| `docs/architecture.md` says that facts that are read again do not say so. It is true only while they are there; a reason at the top does say it | code | corrected, and the hardest sentence is plainer |
| The comment on `facts` hides that `ready` without data means that the Document section gives the reason | code | rewritten |
| The comment on what is compared of two failures is too broad | code, work package | rewritten |
| No test notices when the `type` of a problem is compared too | record | the test does now |
| `quickstart.md`: the tests do not compile on the old code as described; how to look at it by hand is too short | record | corrected |
| `red-proof.md`: the guards are not named, one message is not quoted, and the layout class is held by no test | record, work package | corrected |
| Small mistakes in `plan.md`, `research.md` and the work package | record | corrected |
| In a narrow window the buttons stand below the text when the facts are missing | work package | left so: they stand there when the facts are shown too |

Another maintainer's reviewer then read the finished branch: land after these.

| Finding | Outcome |
|---|---|
| After an outage, when the activation is answered before the facts, the top still points to the Document section, which shows the activation by then, or another reason | the top points there only while it is true, and says "Loading" otherwise; two tests |
| When the facts have failed and the activation hangs, the old facts stand there unmarked, and an old reason stays although a new one is known | such facts carry the note that Charter is being read again; a new reason is shown at once; two tests |
| On the first load the top says "Loading" although the failure is known, until the activation is answered | left so, and written in `docs/architecture.md`: to show it at once would make a box of 200 pixels come and go in an ordinary outage |
| Two imports from one file | one |

A fresh reviewer read this repair: the behaviour is right. On the real page they tried every pair of answers in both orders,
and about 1480 random runs with repeated presses. The top never said anything untrue and never lost the focus; the same check
finds the mistakes in the code before the repair. They asked for two corrections, both made: one of the new tests did not
check how it ends, and `docs/architecture.md` left out two cases.

Two gaps on the same page are older than this change. Other pull requests repair them: "The packs it builds on" disappears
without a reason when the activation cannot be read (issue 52, pull request 75), and the kinds are not read again (pull
request 68).

## In the browser

Chromium with made-up answers, 1280 and 390 pixels wide, light and dark, the base beside this change. The pictures are in
`design/`.

| Case | Height of the header, base | This change |
|---|---|---|
| Everything could be read | 70 | 70, and all below it stands where it stood |
| Only the facts are unavailable | 32 | 272 |
| Only the facts are refused | 32 | 186 |
| The whole activation fails | 32 | 80 |

While the page opens the header grows from 56 to 70, where it grew from 32 to 70. "Read again" does not move the page while
the facts are there. When everything fails on opening, the header changes once, to 80. When everything fails after "Read
again" and the activation is answered last, the note comes first: 70, 86, 80. After an outage, when the facts are answered
last, "Loading" comes between: 80, 56, 70.

axe reports the same rules, as often, on both. They are older: the contrast of the tabs that are not chosen in light
colours, and a button whose name differs from its text. A level of headings that was left out when everything is refused is
no longer reported.

Not looked at: another browser, a screen reader, and a running Charter. So it is not proved that Charter refuses both reads
in the same words. If it does not, both reasons are shown.

## Merged with the other branches

In a separate clone, with the final code. The branches below, all merged together:

| Branch | Head |
|---|---|
| `claude/18-registration-display` | `9b37023` |
| `claude/15-axe-checks` | `4053d64` |
| `claude/16-test-gaps` | `d9e075e` |
| `claude/explorer-fixes` | `f20b903` |
| `claude/markdown-fixes` | `e3292be` |
| `claude/filter-and-dot-ids` | `4b4a608` |
| `claude/17-https-allowlist` | `6d630c9` |
| `claude/mission-type-page` | `2a5e494` |
| `claude/readable-links` | `d8ed2f3` |
| `claude/5-graph-view` | `8560f95` |
| `claude/8-parent-packs` | `f7efb04` |
| `claude/refused-roots` | `211542f` |
| `claude/filter-choices` | `788125b` |
| `claude/delete-unreadable` | `62a703e` |
| `claude/6-drafts-open-edit-save` | `29293a9` |
| `claude/unlisted-roots` | `02eb68a` |
| `claude/narrow-top-bar` | `4030f36` |
| `claude/enlarged-text` | `d1b0b4c` |
| `claude/dialog-fits` | `de91d72` |
| `claude/late-answers` | `e34cf54` |
| `claude/mission-focus-while-changing` | `d1fd0e5` |
| `claude/mission-list-keeps-pages` | `4035b3f` |

All 1532 web UI tests and 39 host tests pass there. In the browser 154 checks pass, 7 fail and 19 are left out in dark
colours on purpose. The same 7 fail without this change: six because two of the branches disagree about `activations/new`,
and one, the relations on a narrow window, with `claude/narrow-top-bar`.

Conflicts that come from this change, each branch merged with it alone:

- `activation.page.ts`, the header: `claude/enlarged-text` changes the list of the two facts, which now stands inside the
  frame. Keep its `fact-list` there, and its `wrap-anywhere` on the header.
- `activation.state.ts`: `facts` and `stateChoices` of `claude/filter-choices` stand at the same place. Keep both;
  `summaryEntries` reads `facts`.
- `activation.state.ts`, the imports: `claude/unlisted-roots`, `claude/delete-unreadable`, `claude/late-answers` and
  `claude/focus-while-changing`. Keep every name of both sides, and one import from `./charter-view`.

`claude/mission-filter-same-revision` was tried as well. It conflicts with the branches above in five files, with or
without this change, so no tests were run with it.
