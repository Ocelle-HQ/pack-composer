# Research: The review of the ten open changes

| Question | Found | Where |
|---|---|---|
| Is an unsaved choice still dropped when a list starts over? | Yes, when the stored packs changed. It is kept when they are the same. What says so is in the Packs tab. | tried in Chromium on the last link |
| Can the list of a pack be asked for in a size? | Yes, `pageSize` 1 to 200, 50 by default, "the service may apply a smaller maximum". The same in 0.1.0-rc.10 and 0.3.0. | Charter's contract, `listPackArtifacts` |
| Does every page of a pack's list carry the fingerprint? | "Each page is one read verified against the source fingerprint, and carries it." | the same |
| Do the places that keep the focus do the same? | No. They look at different moments of the drawing, and "Load more" moves the focus also while its button is still there. | `later-page.ts`, `charter-view-frame.ts`, `changed-note.ts`, `effective-table.ts`, `activation.page.ts` |
| Does the violations table need the container of the shell? | It uses it to fold. Without one the query does not apply and the usual table stays. | `problem-view.ts`, `app-shell.ts` |
| Do the two gaps of #98 belong here? | No, they are in changes that are merged. | #98 |
