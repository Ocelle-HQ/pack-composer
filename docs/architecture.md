# Architecture

Pack Composer is a presentation of Charter. Charter answers what is registered, what composes, what is in force and
why, and who may change it. Pack Composer shows those answers and submits the person's intentions. It keeps no
registry, merges no packs, judges no conflict and decides no authority.

## The pieces

```mermaid
flowchart TB
    subgraph Browser
        P["Pages<br/>connect organisms to feature state"]
        O["Organisms<br/>data in, intentions out; no I/O"]
        U["Atoms and molecules (ui/)<br/>domain-free"]
        S["Feature state<br/>signals, feature-local"]
        PORT["Charter port<br/>transport-free; Result, never throws"]
        A["HTTP adapter"]
    end
    H["Host (host/)<br/>loopback; holds the token; stores and decides nothing"]
    C["Charter API /api/v1"]

    P --> O --> U
    P --> S --> PORT
    A -. implements .-> PORT
    A -->|"same origin: /api/charter/*"| H
    H -->|"node:http + Bearer token"| C
```

### Web UI (`web-ui/src/app`)

| Folder | Holds | May depend on |
|---|---|---|
| `ui/` | Atoms and molecules that know no domain word: the Markdown renderer, the structured-value renderer, loading, empty and error states, badges, breadcrumbs, a button that keeps the focus while it is unavailable | helm primitives (`libs/ui`), the Angular CDK |
| `features/charter/data-access/` | The contract types, the `Result` type, the `CharterPort` abstraction and its HTTP adapter | — |
| `features/charter/state/` | Feature-local state on signals: one injectable per page, provided by that page, plus the connection context | the port |
| `features/charter/organisms/` | Domain organisms: the offering table, artefact body, effective table, problem view, reports. Inputs in, outputs out, no injected services | `ui/`; types only (never values) from `data-access/` and `state/` |
| `features/charter/pages/` | Pages: read route parameters, connect organisms to feature state | organisms, state |
| `features/charter/testing/` | A fixture adapter of the port, for tests and for work without a running Charter | the port |
| `layout/` | The shell: navigation, theme, connection status | state (connection only) |

Rules the code keeps:

- **A port never throws.** Every call returns `ok` (with the entity tag, when Charter answered one), `refused`
  (Charter's problem, unchanged) or `unavailable` (the host, Charter or the network could not answer). Unavailable is
  never shown as empty.
- **Every view has five states**: loading, ready, empty, refused, unavailable. Reading the same thing again (after a
  write, or "Read again") keeps the previous answer on screen, marked as refreshing, until the new one is in; a read
  for something else starts from loading. An answer that cannot be read (cut off, not JSON) is unavailable, not empty.
- **Words are Charter's.** States, reasons, codes and details are shown as Charter answers them. Colour is a display
  choice; an unknown word is neutral.
- **No composition in the frontend.** The offering is shown in Charter's order; what is in force is read per
  activation from Charter. Dependencies are labelled by the names the same offering gives them, nothing more.
- **Writes are intentions.** `state/activation-editor.ts` holds the intent table: each intention (select, unselect,
  exclude, reactivate, apply a preset, set the packs, delete) maps to exactly one Charter operation. A write names the
  entity tag the page last read (`If-Match`; a create under a chosen id sends `If-None-Match: *`). After a write the
  page reads again what it may have changed; a `412` is reported as stale and never retried. That notice goes once the
  activation has been read again, by whichever button, and stays when that fails; after a delete at the revision of
  Charter's list, reading that list again is enough. No other notice goes by reading. An answer is told only on the
  page of the activation it is about, and only that one is read again. If the page shows another activation by then, it
  keeps the answer until it shows the right one again; once the page is left, the answer is lost. A done delete or
  create leads only a person who is still there to the next page. The page offers select or unselect, exclude or
  reactivate, by what the stored document lists; it does not predict whether Charter will allow it.
- **Registration names a precondition too.** The page reads the revision of each pack Charter holds. A registration
  under a held id sends `If-Match` with that revision (so it replaces only what the page showed), and any other sends
  `If-None-Match: *` (so it never replaces a pack the page did not know of). A `412` is reported as stale and the
  holdings are read again; nothing is retried. Until the holdings are known, the page sends no registration.
- **Registration is followed, not stored.** A registration answers `202` with a status; `state/registration.state.ts`
  follows it with an RxJS stream (one request, then one status read at a time, a second after each answer, until
  `succeeded` or `refused`; a few unanswered reads in a row are tolerated; a new request cancels the old; the page says
  when it stops following). Only the registration in hand is shown. The Open Packs index is read through the host
  (`/host/open-packs-index`), which reads it from the configured release, URL or file on every request and keeps no
  copy. The index is discovery only; Charter says what is registered.
- **Feature boundaries.** The Charter feature owns its port and state. Pages communicate through the URL. There is no
  global store and no event bus.

### Host (`host/`)

The host exists because Charter refuses every request a browser makes (an `Origin` or `Sec-Fetch-*` header), which is
a deliberate security property of Charter. It is a transport adapter:

- It **serves** the built web UI and **forwards** `/api/charter/*` to Charter's `/api/v1/*`.
- It **listens on loopback only**, and refuses a request whose `Host` header names anything but itself on loopback
  (DNS rebinding).
- It **holds the token** and adds it to each forwarded request. The page never sees it.
- It forwards **only listed operations**: any read, and the writes the interface offers, each named in
  `host/src/operations.mjs`. Anything else is refused before Charter sees it.
- A **write** must come from the host's own page: same-origin by `Origin` or `Sec-Fetch-Site`, and carrying the
  `X-Pack-Composer-Intent: write` header, which a cross-site page cannot add without a CORS preflight the host never
  grants.
- It forwards with `node:http`, passing on only `Accept`, `Content-Type`, `Content-Length`, `If-Match` and
  `If-None-Match`. (The platform `fetch` adds `Sec-Fetch-Mode`, which Charter refuses.)
- It **stores nothing and decides nothing.** What the interface may do is what the token's scopes allow; Charter
  decides, and its refusal is shown.

It also reads Open Packs' registration index for the page (`/host/open-packs-index`), from the configured source,
on every request. It fetches no pack archive: Charter fetches a registered source itself, and an uploaded archive is
streamed through to Charter.

Its own problems carry a `host_` code and an `X-Pack-Composer-Host` header, so the page tells them apart from
Charter's.

## Reading again

A person reads something again with "Read again" or a button in a section; the page does so itself after a change.

- **It is seen.** A section that is read again says so above what it shows, in every state but loading. Screen readers
  hear it once for the whole page.
- **No request to read is dropped.** One made while the same thing is still being read waits for that read, and the
  older answer is not shown. A paged list starts anew at once instead.
- **The focus is not lost.** When the answer takes away what had it, such as the button that asked, it goes to the
  section, or to the button that asks again now. The page does not scroll, and focus that is elsewhere is left alone.
  In the list of an activation it goes to the row that is there now, and the page scrolls to it.
- **The next page of a list is asked for in place.** Below the list stands one button. It stays while the page is read,
  and so does the reason when the page could not be read before. When rows come, focus that was on the button goes to
  the first of them.
- **A refusal is not the end.** A refused section can be read again from where it stands, as an unavailable one can.
- **Presets need the packs.** They are read for the packs of an activation. When those could not be read, the presets
  show why, and reading them again starts with the packs.

## Changing something

- **The place on the page is kept.** A browser takes the focus from a button that is disabled. So the button that asked
  for a change of an activation is not disabled while it has the focus: it says that it is unavailable, looks so, and a
  press or a held key sends nothing (`ui/hold-focus.ts`). Nor does a press that began then and ends after the
  answer. Every other button that changes the activation is disabled meanwhile.
- **One change at a time, from what is shown.** The next one can be made once the page has read again what the last one
  was made from. In between, it would name a revision already used up.
- **What an answer takes away hands the focus on.** In the list of an activation it goes to the row that is there now, to
  its link and not to a button that would change another artefact. When no row is left, the section takes it.
- **A closed notice hands it on too**, to the chosen tab, which stands below it. The person can close every notice about
  how a change of an activation ended, also when that is not known.

## What is deliberately not here

- No registry, activation store or conflict resolution of its own.
- No multi-user authorisation: the host is for one local operator. Per-user authority is Charter's to decide.
- No pack-source authoring.
- No repair of an activation Charter cannot serve: its read is refused with `500` or `422`, for example because a pack
  it builds on is gone. It can only be deleted. The page asks for Charter's list, which reads no pack, and the delete
  names the revision that the list gave and the confirmation showed: the one write to an activation that does not name
  an entity tag the page read. Without a revision nothing is deleted, and the page says so. `If-Match: *` is never sent.
- No shared component package, federation or composition host yet: one Angular application, with feature folders.
