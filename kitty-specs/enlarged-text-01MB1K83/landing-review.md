# Landing review

A fresh reviewer read the whole change as a maintainer would, before the history was folded.

## Verdict

Land, once the operator has answered the two questions below. Both are answered. No blocking finding. These were asked for and are done:

- The two buttons in the head of an activation wrap. They fitted at 320 px and 200% by a quarter of a pixel, inside the margin of the page. A check for it was added.
- Lines of the record that were older than the code: the table of violations also changes at the normal text size, and it has styles of its own.
- Two edge cases are named in `spec.md`: where "Dismiss" goes below its heading, and a window of 320 px with a scrollbar that takes room.

## Noted, no change made

- A second landing review, on the folded branch, also read the wrapping buttons and said "land". It found one more exception, the summary above the tabs of an activation; it is named in `spec.md`.
- The two classes for the first row of a change that is done stand on its frame and are harder to read there. On the row itself they would conflict with pull request 22. Once that is in, they can move.
- At 768 px and 100% a short table of violations that fitted is now a longer list.

## Not verified

Firefox, Safari, a real screen reader, and the text size setting of a browser (the size of the root was set). In a browser that drops the roles of a table when its rows are blocks, a screen reader would read the values without the names of the columns.

## The look of the violations (PC-014)

Below 896 px at the normal text size pointer, code and detail of a violation stand below each other, each under its name, also where a short table fitted before. Pictures: `design/violations-100-*`.

**State: settled by the operator on 2026-12-29:** in narrow windows the violations are shown as blocks. The answer came the same way as the one below.

## Exception to PC-009

The project charter asks for a test in the suite that fails without the fix. The browser checks of this mission need the runner that pull request 22 brings, so they wait as `research/browser-checks.patch`. They were shown red and green in a trial merge.

**State: granted by the operator on 2026-12-29.** Asked whether this fix may land before its browser checks can run in the project, with the checks added once pull request 22 is merged, the operator answered yes. The answer was given to the session that coordinates the missions and passed on from there.
