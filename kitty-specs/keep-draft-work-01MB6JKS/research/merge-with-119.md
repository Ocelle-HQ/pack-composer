# With #119 and #118

Tried in a local merge of this branch with #118 (`694fbe07`) and #119 (`13b0c2f4`). Nothing of it was pushed.

- **#118** merges without a conflict.
- **#119** conflicts in two files, because both change the same lines. Whichever lands second takes both sides:
  - `web-ui/src/app/layout/app-shell.ts`: keep the links of this branch and give each `ariaCurrentWhenActive="page"`, also "Drafts".
  - `web-ui/src/app/app.spec.ts`: keep both tests, and add `['/drafts', 'Drafts']` and `['/drafts/content', 'Drafts']` to the table of #119.

`current-page-after-119.patch` beside this file holds both, made against this branch. Once #119 is in: take this branch's side of the two files, then apply the patch.

With that, 1,071 web UI tests pass. In Chromium's accessibility tree the link of a changed draft is named "Drafts (unsaved changes)", on the draft's page and on "Offering". On the draft's page it carries `aria-current="page"` as well; on "Offering", the link "Offering" does. Not tried with a screen reader.
