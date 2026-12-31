# Red proof

Each test for a fix was run on its link as it was before the fix. Messages are shortened with "…".

| Link | Test | Message seen |
|---|---|---|
| 71 | A section is a named part of the page only while it has the focus | expected [ 'group', 'Answer', '-1' ] to deeply equal [ null, null, null ] |
| 71 | "Load more" says that it is unavailable while the page is read (both pages) | expected null to be 'true' |
| 86 | The adapter asks for the artefacts of a pack in the size it is given | the address without `&pageSize=100` |
| 86 | A pack's list of 100 rows is read again in one request | two requests instead of one for 100 |
| 93 | "Read the list again" reads the list alone, and the note says that the rest may be older (both pages) | expected [ 'packs/foundation', …(3) ] to deeply equal [ Array(1) ]; for an activation seven requests instead of one |
| 93 | The same when the list is read only at the next try (both pages) | the same, one try later |
| 93 | The note stays when the list has caught up with the facts (both pages) | expected '' to be 'This pack may have changed …' |
| 93 | The note does not come along to another pack or activation (both pages) | expected false to be true, on the line that asks whether it was there at all |
| 93 | The note stands beside the word that the list does not go on, and ends after "Read the list again" and "Read again" (both pages) | expected [] to deeply equal [ 'Read again' ] |
| 93 | The packs chosen are kept, and saving names the revision that was shown, after a list that started over | expected [ false, true ] to deeply equal [ true, true ] |
| 71, 89 | The button below a list says that a press does nothing also after a failure, and while the list is read again | expected null to be 'true' |
| 93 | A list is not mixed when the pack is replaced and put back around its first page | expected [ 'two-1', 'two-2', 'one-3', 'one-4' ] to deeply equal [ 'two-1', 'two-2' ] |
| 93 | The note stays when a pack is replaced and put back while it is read again | expected '' to be 'This pack may have changed …' |
| 90 | A button is given the focus while it is unavailable; while another window has the focus | `hold()` did not exist. Without the line it is about, the second gives: expected { disabled: false, ariaDisabled: null } to deeply equal { disabled: false, …(1) } |
| 77 | The violations are a table to a screen reader | expected a "rowgroup" before the rows of the body: Chromium had dropped it, also on a wide page |

Written after the change they are about, and shown red by taking it back:

| Link | Test | Taken back | Message |
|---|---|---|---|
| 93 | The note is there also when the facts could not be read | the note after a new start waits for the facts | expected '' to be 'This pack may have changed …' |
| 93 | The note goes after "Read again" at the top and after a change by the person, once that is answered | the mark that the list started over is not taken away by reading again | the note is still there |

Two more tests on 93 guard what is so already, each shown by a break: the note stays when a read that was asked for before is answered after, and it stays after another filter.

## A check that failed now and then

"/register: every tab is inside the window" (77) could measure before the page's own font was in. The font shown until then is wider: at 320 px and text at 200% the row of tabs ends at 323 px, with the page's font at 288. When every font comes up to 1.5 seconds late, the old check fails 13 of 90 times, always with "outside at 320 px, text 200%".

The new check waits for the fonts and fails 0 of 600 times under the same delay, with eight at once. The other checks that measure did the same: with late fonts the old ones fail 7 of 384 times, the new ones 0 of 384.

## A page that was too wide only elsewhere

On GitHub's machines the connection page needed 321 px at 320 px with text at 200%. With `--font-render-hinting=full` the browser here needs 321 px too: the link "Browse the offering" does not wrap, and ends there. So it is the page, not the measuring.

| Before the repair, text at 200%, 320 px | Needs |
| --- | --- |
| the font as drawn here | 320 px |
| the font with full hinting | 321 px on `/` |
| letter spacing of 0.08em | 357 px on `/`, 346 on a pack and an activation, 325 on `/register` |
| letter spacing of 0.12em (WCAG 1.4.12), after those were repaired | 328 px on `/activations/-/new` |

A button can also stick out of the margin without widening the page. The second review found that nothing noticed this for "Create activation". The check with the wide font measures every button, link and list now. With that edit undone it says "Create activation ends at 309.1875, the margin is at 288". It also found one more, now repaired: "Preview (dry run) ends at 306.6875, the margin is at 288".

When the page's own fonts cannot be loaded, the system's are shown. Nine pages with all their tabs, text at 200%, in windows of 320, 390 and 768 px:

| Fonts of the system | Before | After |
| --- | --- | --- |
| DejaVu | 4 pages too wide, up to 361 px; both tabs of `/register` outside | none |
| Inter and JetBrains Mono | 4 pages, up to 347 px | none |
| Liberation Sans and Mono | 3 pages, up to 327 px | none |

If every text is in a font of fixed width, `/register` still needs 346 px and `/activations` 338. That is left as it is.

After the repair every page fits in all of them. At the normal text size the tabs, lists and links that were changed have the same place and size as before, from 320 to 1280 px.

## Tests whose promise changed

88 reads what stands around a list again by itself. 93 replaces that by the note, so these tests of 88 and 89 say something else from 93 on, or went because the tests of the note say it:

| Test | From 93 on |
|---|---|
| list-starts-over: "is read again once the new rows are in, and not before" | "it is read alone, and the note says that the rest may be older, until that is read" |
| list-starts-over: "stays while Charter cannot be reached, and is read again when the list can" | "the note is there also when that is read only at the next try" |
| pack-replaced: "keeps what stands around it while Charter cannot be reached" | the same test, on the page of a pack |
| pack-replaced: "is read again by that button, then what stands around it" | asserts that what stands around it was left alone |
| paged-list-starts-over: four tests of when the owner is told | one: it is told once, when the list starts over. That a late answer is not taken, and how many rows the next try asks for, have a test each |
| filter-after-change: two tests of a change between a new list and the rest | nothing is read between the two any more; the note stands until the person reads the rest |
