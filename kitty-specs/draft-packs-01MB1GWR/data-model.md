# Data model

All of it is in memory, in one tab.

| Thing | Holds |
|---|---|
| **DraftFile** | path, bytes now, bytes as opened (none if added), removed or not. Text is decoded strictly as UTF-8; if that fails the file is "not text" |
| **Draft** | files by path; start; state number; last saved contents and time; last answer |
| **Start** | `empty`, or file name and `pack_version` as opened; whether the pack was opened as a new version or as one's own; what Charter held for the descriptor id then (pack id, version, revision), or that it could not be read; whether Charter said `unchanged`, and for which revision |
| **Item** | kind (from the file name, the page's own grouping), id (from inside the file; the file name if it cannot be read), title, companion files |
| **Finding** | file, JSON pointer or none, words of the page |
| **Answer** | state number; `accepted` (Charter's result unchanged), `refused` (Charter's problem unchanged) or `no answer` with the reason |
| **Place** | what a pointer leads to: field, file, a file not in the draft, nowhere |

## Derived, never stored

- **Changed**: bytes now differ from bytes as opened. Typing a change back makes the file unchanged.
- **Unsaved**: contents differ from what was last handed to the browser; for a fresh draft, from what was opened.
- **Manifest**: in the archive only if nothing is changed.
- **Version not changed**: something is changed, and `pack_version` reads as it did when opened.
- **To delete in the repository**: paths as opened that are not in the saved archive.
- **Goes away**: items Charter lists for the held pack, over all pages, minus the draft's items, by kind and id. "Cannot compare" if a page of the list or a file of the draft cannot be read.

## Pack id and precondition, from one function

| Descriptor id is held | Sent to | Precondition | Confirmation |
|---|---|---|---|
| no | `name` of the draft, can be changed | `If-None-Match: *` | none |
| yes, and Charter said `unchanged` for this revision, or it was registered from this tab | the held pack id | `If-Match` with the revision on screen | none |
| yes, otherwise | the held pack id | the same | "Replace 3.1.1 all the same" |
| yes, and `modified` | the held pack id | the same | the one for `modified`, and the one above if it applies |
| not known (offering refused or unavailable) | nothing is sent | | the page says why |
| `pack.yaml` cannot be read | a check goes to the pack id last known, or the one the person types; registering too | as above, with the pack that has this pack id | as above |

A check never has a precondition.
