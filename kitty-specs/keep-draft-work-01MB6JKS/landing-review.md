# Landing review

The whole branch against `main` (`a530d1b7`), read by an agent that wrote none of it and did not review the work package. It ran its own copy, its own scripts and its own checks.

**Result: land**, for the product files as of `ec7032f1`. The two looks before said "land after changes".

## What it found, and what became of it

| Look | Finding | Now |
|---|---|---|
| 1 | A path of many slashes made a small archive take seconds to minutes in Node, not in Chromium | the ends of a path are found by hand |
| 1 | After saving without a change, the notice spoke of "your changes" and offered "I have the file" | it speaks of what is in the file, and offers nothing when no change is in it |
| 1 | A heavy test had the usual limit of 5 s and failed once on a busy machine | limit of 30 s, as the other heavy tests |
| 1 | Confirming while another archive opened was called a change of the draft | the files are compared |
| 1 | A gzip in several parts was called damaged | the page names the form it does not open |
| 1 | No axe check of a draft that the person has | added |
| 2 | The bar took functions from `draft/`, of which it may use the types only | the state works it out and hands it over |
| 2 | The new test for slashes saw the fault by its time only | it looks at what is given to a pattern |
| 2 | The commit of the mark could no longer be taken back alone | it can; the rest builds and passes its tests |

**One limit stays, known:** who presses "I have the file" for one file just as the next one is ready says it of the next one. The button belongs to that one by then.

## What it checked

- Build, 757 web UI, 39 host and 114 browser checks.
- axe of its own at 320 and 1280 px in both themes; keyboard, forced colours, text at 200%.
- The sentences on the page in 13 orders of saving, confirming, typing and typing back.
- The bar in every window from 730 to 830 px beside a scrollbar, with six words for the status.
- Seven faults put in on purpose. A test failed for each.
- No Spec Kitty or repository settings of `main` changed. No machine paths in what is new.

Not checked by it: other browsers, screen readers, real Windows high contrast, a cancelled download, the real packs, and a live Charter. The implementer checked those three, the downloads cancelled by a script; see `red-proof.md`.
