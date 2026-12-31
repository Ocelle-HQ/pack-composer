# Red proof

The tests ran against the code as it was after the merge of `main`. Two names that the tests use were added first without doing anything (`confirmFile()` as an empty method, `paxRecords` exported), so that the run compiles. 14 of 97 failed, each on the assertion it is about.

| Test | Failed with |
|---|---|
| has the browser ask before closing until the person has what they changed as a file | after "Save as a file": `expected false to be true` (the browser does not ask) |
| takes the word of the person only for what was handed over | after the second file was handed over: `expected +0 to be 1` (counts as saved) |
| takes the word of the person that they have the file, and says from when it is | no button "I have the file" |
| says before a draft is discarded that nobody knows whether the browser kept the file | no button "I have the file" |
| offers no word on an earlier file once a save has failed | no button "I have the file" |
| says what it handed over, what is missing in it, and what comes next | `to contain 'It lists checksums of the pack's files, and they no longer fit.'` |
| goes to a file chosen in the selection field only when asked, and to its name | `expected '/drafts/content?file=README.md' to be '/drafts/content'` |
| groups files by the folder of the pack they are in, those in none first | groups by Charter's kinds |
| opens an archive, lists every file, and shows pack.yaml | order of the groups |
| five tests on limits | the old sentences |
| marks the link to the drafts on every page while a draft has unsaved changes | `expected 'Drafts' to be 'Drafts (unsaved changes)'` |

## In place of the test that measured time

Both faults it guarded were put back into `tar.ts`, one run for both:

| Fault | Test | Failed with |
|---|---|---|
| every folder of every path is kept | keeps one place for each file, however deep its path is | `expected 40080 to be less than 200` |
| every record of an extra header is kept | keeps of an extra header only what it uses, because it is copied for each entry | `{ k1000: 'a', … }` in place of `{ path: 'p/b' }` |

## In a browser

- Chromium, each download really cancelled, then the tab closed. The browser asks after: save; save and "Hide this"; save and going to another page; save, "I have the file" and typing; the same and saving again. It does not ask after save and "I have the file".
- The bar at every fifth pixel from 300 to 1000, with "Charter 0.2.0-rc.10", "Charter unavailable" and "Charter connecting": nothing runs over anything, no sideways scrolling, one row from 800 px (50rem) on.
- The mark, in both themes, in two rows at 390 px and in forced colours: seen, and the link does not move.

## Real packs

- The 20 packs of Open Packs v0.8.0, 1,065 files, checksums of the archives compared with the index. Each was opened in the browser, `pack_version` changed, saved, and compared with Python's `tarfile`: that value differs and `pack-manifest.yaml` is left out, nothing else, and whether a file can be executed is the same.
- Charter 0.3.0, through the host, with `foundation` and `testing` registered: the saved `java` is accepted in a dry run (`succeeded`, version 99.0.0), and Charter holds no `java` afterwards.
