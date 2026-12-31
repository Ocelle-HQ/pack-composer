First step of #6. A new area "Drafts" opens a pack's archive (`.tar.gz`) from a file, shows its files, takes changes to their text, and hands the result to the browser as an archive again. Checking and registering a draft with Charter, adding files, and forms follow in pull requests of their own.

You decided on #6 on 29 December that packs may be edited as drafts. This pull request does not wait for the questions still open there, but it assumes two answers:

- **The words in `docs/architecture.md` are our proposal.** "No pack-source authoring" becomes: no pack-source repository, but a draft as unsaved state of the page, in one browser tab, never in the host, in browser storage or in Charter.
- **Saving a draft as a file fits Q-4 as you mean it.** The file is the person's own; Pack Composer stores nothing.

One question we ask here again, not as a condition: will Wayfinder's "Administration is not authoring" change with this?

**There is another way to edit, and it is yours to weigh.** Charter can also write one artefact at a time with `If-Match` (for example `putPackDirective`), which the host does not forward today. A draft works on a whole archive instead, so that every file can be changed, also those of kinds without such a write, and nothing changes in Charter while a person is still working; in return, registering it replaces the whole pack.

## What it does

- Only what was edited differs in the saved archive: line ends, byte order marks, unknown fields and whether a file can be executed stay. Dates, owners and other permissions, empty folders, and files macOS puts beside the pack's folder are not kept. The page says so.
- `pack-manifest.yaml` is left out once anything changed, because its checksums no longer fit. The page says so.
- An archive is opened whole or not at all, and the page names what is wrong: links, devices, paths that lead out of the pack, names that differ only in case, damaged archives, a gzip in several parts. The limits (32 MiB, 10,000 entries, paths of 4,096 characters, plain characters in names) are this page's own.
- **A draft counts as saved only when the person says "I have the file".** A page cannot see whether the browser kept a file or the person cancelled. Until they say so, the browser asks before the tab closes. What was changed after the file was handed over is named as not in it, on the page and before anything is discarded.
- The draft stays while you look at other pages. Nothing of it is sent anywhere.
- No new dependency. Other pages do not load the code of the drafts.

## New on every page

- **"Drafts" is a fifth link in the top bar.** The bar stays one row from 768 px, also beside a scrollbar; between 752 and 800 px the links stand closer for that. Below, it wraps and scrolls away with the page, as before.
- **The link has a dot while a draft has unsaved changes**, and its name then says "unsaved changes". This is a commit of its own and can be taken out alone.

## The points of your review

| Point | |
|---|---|
| 1, 2 The decision, and the other way to edit | Decided, or named above. |
| 3 Charter never checks the draft | Later, in the next pull request. Until then the page says so, and says that "Preview" on the Register page asks Charter without registering. |
| 4 Copies of Charter's rules | The table of kinds is gone; files are grouped by the pack's own folders. No sentence says what Charter would refuse. The limits stay to protect the browser, and are called the page's own. |
| 5 Work can be lost | Repaired, as above, and seen from every page. |
| 6 Metadata | The page says what is not kept. |
| 6 Layers | The browser's part is behind the data-access layer, and no page takes a value from another. |
| 6 The test on time | It counts work now. Both faults it guards were put back to see it fail. |
| 6 The selection field | It goes nowhere by itself; "Show" does. |
| 6 axe | Both routes, a changed and saved draft at full width and at 320 px, one the person has as a file, and a refused archive. |

## How it was checked

- Build without a warning; 757 web UI, 39 host and 114 browser checks pass, none skipped.
- The tests for the repairs were seen to fail first; the list is in `red-proof.md`.
- In Chromium, with each download really cancelled: the browser asks in every order of saving, hiding, going to another page and typing, and does not ask after "I have the file".
- All 20 packs of Open Packs v0.8.0 (1,065 files) were opened, `pack_version` changed, saved, and compared file by file with another program: only that value differs, and the manifest is left out.
- Charter 0.3.0 accepts such an archive of `java` in a dry run.
- Another agent reviewed the work package and rejected it twice before it passed; a second one read the whole branch against `main` three times. What they found and what became of it is in `landing-review.md` and the review cycles of the record.

Checked in Chromium only, and not with a screen reader.

## Known limits

- A crash, or a browser that drops a tab in the background, loses the draft. The page says from the start that a draft is only in this tab.
- Texts over 1 MiB are shown by their size only. The largest text in Open Packs has 122 kB.
- In a file with two kinds of line ends, a deleted line can come back with the usual one when it is undone after another change.

## With other open pull requests

Tried together with #102 and the coming state of #77 (enlarged text, top bar):

- One conflict, in `docs/architecture.md` (two places). How to resolve it is in `kitty-specs/keep-draft-work-01MB6JKS/research/merge-with-round-2.md`.
- The checks of the top bar there list its links by name. `research/top-bar-after-round-2.patch` beside it adds "Drafts" in two lines.
- Together they build, and 1,088 web UI, 39 host and 250 browser checks pass in CI. Four browser checks of enlarged text fail on the Connection page (1 px too wide at 320 px). They fail in the same way with #77's coming state alone, and are being repaired there.

It is up to date with `main` (`a530d1b7`), by a merge. The record of this work is in `kitty-specs/keep-draft-work-01MB6JKS/`, that of the first step in `kitty-specs/draft-packs-01MB1GWR/`.

Refs #6

---
_Generated by [Claude Code](https://claude.ai/code)_
