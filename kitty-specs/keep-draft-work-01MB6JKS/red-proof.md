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
- The bar at every fifth pixel from 300 to 1000 and at 752, 753, 766 to 769, 799 and 801, beside a scrollbar that takes room, with the mark shown and six words for the status, "Charter 0.3.0" and "Charter 0.2.0-rc.10" among them: nothing runs over anything, no sideways scrolling, one row from 752 px of room (47rem) on. A link is never smaller than 32 px, and the status is at least 29 px away from the links.
- The mark, in both themes, in two rows at 390 px and in forced colours: seen, and the link does not move.

## Real packs

- The 20 packs of Open Packs v0.8.0, 1,065 files, checksums of the archives compared with the index. Each was opened in the browser, `pack_version` changed, saved, and compared with Python's `tarfile`: that value differs and `pack-manifest.yaml` is left out, nothing else, and whether a file can be executed is the same.
- Charter 0.3.0, through the host, with `foundation` and `testing` registered: the saved `java` is accepted in a dry run (`succeeded`, version 99.0.0), and Charter holds no `java` afterwards.

## Second round, after the reviews

Written against the first round of this work; each failed on the assertion it is about.

| Test | Failed with |
|---|---|
| says of what changed after a save that it is not in the file, before anything is lost | no sentence "Later changes in 1 file are not in it." |
| says what it handed over, what is missing in it, and what comes next | the old sentence in the notice |
| does not say that the manifest is missing when it is not | "I have the file" offered for a file without a change |
| replaces a draft of which the person only said, while the archive was read, that they have the file | `expected false to be true` |
| reads folders in no time, however many slashes one path has inside it | 69 s in Node, with a limit of 30 s |

The last one sees the fault only where the engine searches anew from every slash. Chromium does not; Node, where the unit tests run, does. The sentence on a gzip in several parts was changed together with its test and not seen red.

Four lines were taken out again to see that something notices. In the first round nothing did.

| Taken out | Test that fails |
|---|---|
| the focus after "Hide this" | takes the word of the person that they have the file, and says from when it is |
| the focus after "I have the file" | the same |
| "I have the file" on the first page of the drafts | says of what changed after a save that it is not in the file, before anything is lost |
| the order of the groups | groups files by the folder of the pack they are in, those in none first |

The real packs were opened, changed, saved and compared once more after this round, with the same result.
