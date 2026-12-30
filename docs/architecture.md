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
| `features/charter/state/` | Feature-local state on signals: provided by the page that uses it, plus the connection context | the port |
| `features/charter/organisms/` | Domain organisms: the offering table, the picture of the packs, the list of what is in force, the relations of one artefact, artefact body, effective table, problem view, reports. Inputs in, outputs out, no injected services | `ui/`; types only (never values) from `data-access/` and `state/` |
| `features/charter/state/` | Feature-local state on signals: one injectable per page, provided by that page, plus the connection context, plus the draft, provided by its area | the port |
| `features/charter/draft/` | Pure functions on the files of a draft: archive, change of a text. No Angular, no port | nothing; `state/` may use it, organisms its types only |
| `features/charter/organisms/` | Domain organisms: the offering table, artefact body, effective table, problem view, reports. Inputs in, outputs out, no injected services | `ui/`; types only (never values) from `data-access/` and `state/` |
| `features/charter/pages/` | Pages: read route parameters, connect organisms to feature state | organisms, state |
| `features/charter/testing/` | A fixture adapter of the port, for tests and for work without a running Charter; `src/main.fixture.ts` starts the app with it, and production code never imports it | the port |
| `features/charter/testing/` | A fixture adapter of the port, for tests and for work without a running Charter; lists and runs for the tests | the port; `state/`, whose functions make those lists and runs |
| `layout/` | The shell: navigation, theme, connection status | state (connection only) |

Rules the code keeps:

- **The page of an artefact under an activation shows only what Charter answered.** What is missing has no row: it is
  never shown there as "no", a dash or an empty value. Charter answers a mission type without state, reason, required,
  policy, enforcement, revision and fingerprint, and an asset without state, reason, required and enforcement. The page
  takes the ids it needs from its own address.
- **A port never throws.** Every call returns `ok` (with the entity tag, when Charter answered one), `refused`
  (Charter's problem, unchanged) or `unavailable` (the host, Charter or the network could not answer). Unavailable is
  never shown as empty.
- **A list Charter pages is empty only when Charter has no more.** While no page held an item but the last answer names
  a next one, the page says that Charter has listed nothing so far and has more. Each further page is read only when
  the person asks for it.
- **What Charter could not read or refuses is not nothing.** The list of activations says how many could not be read,
  and the offering and "New activation" show the pack closures Charter refuses, also when there is nothing else.
- **Every view has five states**: loading, ready, empty, refused, unavailable. Reading the same thing again (after a
  write, or "Read again") keeps the previous answer on screen, marked as refreshing, until the new one is in; a read
  for something else starts from loading. An answer that cannot be read (cut off, not JSON) is unavailable, not empty.
- **Pack text is untrusted.** It is shown as sanitised Markdown. No `class` written in it reaches the page, so it cannot
  use the application's styles; only the renderer's own classes do. No image is loaded: a Markdown image's
  description stands in its place as text, and an image written as raw HTML is dropped. A task says "Done:" or
  "Not done:" before its text.
- **Words are Charter's.** States, reasons, codes and details are shown as Charter answers them. Colour is a display
  choice; an unknown word is neutral. A write shows Charter's `Retry-After` when Charter refuses the request itself
  (a job refused after acceptance carries none) and the value is whole seconds or an HTTP date; the page never acts
  on it.
- **No composition in the frontend.** The offering is shown in Charter's order; what is in force is read per
  activation from Charter. Dependencies are labelled by the names the same offering gives them, nothing more.
- **A filter shows what the list asks for.** The states to filter by are those of Charter's summary. A chosen state
  stays in the filter, without a count, when a later summary leaves it out or cannot be read, until the person chooses
  another state or every state.
- **No composition in the frontend.** The offering is shown in Charter's order; what is in force is read per activation
  from Charter. Dependencies are labelled by the names the same offering gives them. One list goes further, and only
  this far: before a registration from the index, and after Charter refused a pack of one's own because packs it builds
  on are not held, the page follows the descriptor ids in the index's `depends_on` to the packs Charter does not hold,
  stops at each held one, and shows them in the order the index publishes. It compares no version with a range, sorts
  nothing and chooses no version. The person agrees to the list; Charter decides on each pack. For a pack of one's own,
  the descriptor ids are read out of Charter's sentence (`state/unheld-packs.ts`) and used for two things: each is
  labelled with the index's name, and, when the person asks for the list, those in the index are the packs it opens
  with. Nothing is sent from them without agreement to the list.
- **A filter shows what the list asks for.** The states to filter by are the names in Charter's summary that are
  states: `active`, `inactive` and `excluded`. The summary counts more than states, and Charter refuses to list by the
  rest. The three names come from `EffectiveArtifactState` in Charter's contract and stand in
  `state/activation.state.ts`, because no read answers them as data. A chosen state stays in the filter, without a
  count, when a later summary leaves it out or cannot be read, until the person chooses another state or every state.
- **A filter says when its choices could not be read.** The Kind filters of a pack and of an activation say when the
  kinds are being read, and when they could not be read: Charter's refusal, or the reason, with a button to ask again.
  The list never waits for the kinds. The page of an activation reads unread kinds again whenever it reads again; kinds
  it has are not read twice.
- **Writes are intentions.** `state/activation-editor.ts` holds the intent table: each intention (select, unselect,
  exclude, reactivate, apply a preset, set the packs, delete) maps to exactly one Charter operation. On the Packs tab,
  the pack closures Charter refuses stand above the packs to choose from. Every pack the activation builds on has a box
  there, also one the offering does not list: it is marked as such, and a save sends exactly what is ticked. When the
  person reads the page again, the packs on offer are read too. A choice that is not saved stays, also when a read
  fails; only when the stored packs changed does it start again from them, and the page says so. A write names the
  entity tag the page last read (`If-Match`; a create under a chosen id sends `If-None-Match: *`). After a write the
  page reads again what it may have changed; a `412` is reported as stale and never retried. That notice goes once the
  activation has been read again, by whichever button, and stays when that fails; after a delete at the revision of
  Charter's list, reading that list again is enough. No other notice goes by reading. An answer is told only on the
  page of the activation it is about, and only that one is read again. If the page shows another activation by then, it
  keeps the answer until it shows the right one again; once the page is left, the answer is lost. A done delete or
  create leads only a person who is still there to the next page. The page offers select or unselect, exclude or
  reactivate, by what the stored document lists; it does not predict whether Charter will allow it.
- **Registration names a precondition too.** The page reads the offering, then each pack it lists and the pack each
  refused closure starts from (the offering names a held pack whose closure Charter refuses only there; an entry
  without a `root` is passed over). A held pack's descriptor id, version, state and revision come from that one read
  of the pack; if it fails, the offering's facts (for a refused closure's root, only the id) are shown without a
  revision, the row says why it could not be read, and nothing is sent under that id. A row whose id Charter holds,
  and the form's notice, also say why Charter refuses that pack's closure. A registration under a held id sends
  `If-Match` with the revision (so it replaces only what the page showed), and any other sends `If-None-Match: *` (so
  it never replaces a pack the page did not know of). A row of the index compares the index's descriptor id with the
  held one when both are there, and otherwise says it matched by id only. Where another pack holds the id, the row
  offers no write, because "Replace" would be untrue of a pack that the row itself shows to be another one. It does
  not say what Charter would answer; Preview still asks. A `412` is reported as stale, also when it ends an accepted
  registration; no registration is retried. The page then reads the holdings again by itself. Its notice says that
  nothing was registered and why for as long as that registration is in hand, but asks for a reading, with a button,
  only while the holdings or the revision of the pack could not be read. When that button goes, focus lost with it
  goes to the registration's heading. The revisions are read again together with the offering, and nothing is
  sent meanwhile, nor until the holdings are known. The page says when the holdings are being read, and when they
  cannot be, why, with a button that reads them again; if the answer takes the button away, focus that would be lost
  with it goes to the page's heading. After a registration is sent, focus lost with the disabled button goes to the
  registration's heading, which is scrolled into view only for keyboard users.
- **Registration is followed, not stored.** A registration answers `202` with a status; `state/registration.state.ts`
  follows it with an RxJS stream (one request, then one status read at a time, a second after each answer, until
  `succeeded` or `refused`; a few unanswered reads in a row are tolerated; a new request cancels the old, also when the
  page refuses to send it; the page says when it stops following). Only the registration in hand is shown. The Open
  Packs index is read through the host (`/host/open-packs-index`), which reads it from the configured release, URL or
  file on every request and keeps no copy. The index is discovery only; Charter says what is registered.
- **A fixed path never takes the place of an id Charter gives.** An id fills one segment of the address. The page
  that creates an activation is at `activations/-/new`, one segment further, so no id leads there; `activations/new` is
  the activation called `new`.
- **Registration is followed, not stored.** A registration answers `202` with a status; `state/registration-follow.ts`
  follows it with an RxJS stream (one request, then one status read at a time, a second after each answer; a few
  unanswered reads in a row are tolerated; a new request cancels the old). It ends as succeeded, as refused, or without
  an answer: the request got none or a `5xx` other than Charter's `503`, the status could not be read, or ten minutes
  passed. (The browser's timer stands still while the machine sleeps, so by the clock it can be longer.) Then the page
  says why, and that the pack may be registered (for a dry run, only that the preview's result is not known), does not
  call it a refusal, and reads again what Charter holds, unless it was a dry run. It also reads that again when Charter
  refuses a pack of one's own because packs are missing: which of them are still missing is said only from a reading
  made after the refusal. Only the registration or the run in hand is shown. The Open Packs index is read through the
  host (`/host/open-packs-index`), which reads it from the configured release, URL or file on every request and keeps no
  copy. The index is discovery only; Charter says what is registered.
- **A run sends what was agreed to, and stops at the first pack that does not succeed.** Packs, order, archive, digest
  and precondition are copied when the person agrees. A pack that is not held is only ever created (`If-None-Match: *`);
  only the wanted pack, when Charter holds it, is replaced, at the revision shown (`If-Match`). A list cannot be agreed
  to while another pack holds the id of a pack it would send: that one could only fail, after the ones before it were
  registered for good. The wanted pack can still be asked for alone while its own id is free.
  `state/registration-run.ts` sends the next pack once Charter says that the one before succeeded. A refusal, a missing
  answer or the person's stop ends it, and so does leaving the page. What Charter holds is then read again, and the
  run's table shows it as read. Nothing is taken back or sent again by itself: going on is a new list, made from what
  Charter holds then. While a list or a run is shown the page speaks through one polite announcer, and everything else
  in it is silent.
- **Feature boundaries.** The Charter feature owns its port and state. Pages communicate through the URL. There is no
- **A draft outlives a change of page.** Its state is provided by the route of the drafts area, not by a page, so that it
  is still there when the person comes back. It is the only such state besides the connection.
- **Feature boundaries.** The Charter feature owns its port and state. Pages communicate through the URL. The pages of the
  drafts area also share the draft. There is no
  global store and no event bus.
- **Relations are Charter's edges.** The relations page reads Charter's graph of an activation once per visit. For a
  chosen artefact or step it shows every edge that starts or ends there, under Charter's own word. It joins nothing over
  several steps. The graph holds only what is in force, and the page says so. When the graph has no link to an artefact,
  the page says that; it does not show it as one without relations. Lines are decoration: headings and lists say the
  same.
- **Titles of directives are a second read, and may be missing.** The graph gives ids only. The page reads the titles
  after the graph. If all or some cannot be read, the page says so and why, and offers to read them again. Everything
  else works by id.
- **The picture of the packs is placed by the dependencies they declare,** and by nothing else. It reads them from both
  ends, so a pack also says what needs it. A pack stands to the right of every pack it depends on, unless they need each
  other in a circle, which Charter refuses today. Charter also composes over `parent_pack`, but the offering names no
  parent, and not what a refused pack depends on. The page says so and does not guess.
- **Every page loads what an `index.ts` exports.** So what only one page needs, and is large, is imported from its own
  file and not exported there: the relations and the picture of the packs.
- **Every page and tab is checked with axe, in both themes,** once its data is shown. So are a write that is done or
  refused, a refused create, a refused page, a finished registration, the filled registration form and a mission type.
  A new page or tab must be added to `web-ui/e2e/accessibility.spec.ts`.
- **The relations and the picture of the packs are checked further,** in `web-ui/e2e/relations.spec.ts`: more states,
  narrow windows, lines, the keyboard and the time to draw. In a narrow window the top bar is left out, because it does
  not fit there on any page.
- **Not checked with axe:** the theme menu, the delete dialog, loading and re-reading states, empty and unavailable
  states and narrow windows of the other pages, other refusals, failed or stale outcomes, dry runs, a file that is no
  archive, and whatever the fixtures do not hold (such as refused closures, linked governance, write warnings or the
  violations in a refusal).
  Not checked: the theme menu, loading, empty, unavailable and re-reading states, other refusals,
  failed or stale outcomes, dry runs, a file that is no archive, and whatever the fixtures do not hold (such as refused
  closures, linked governance, write warnings or the violations in a refusal). A new page or tab must be added to
  `web-ui/e2e/accessibility.spec.ts`.
- **The delete dialog is checked on its own,** in `web-ui/e2e/confirm-dialog.spec.ts`: with axe, and in small windows with
  enlarged text.

### Host (`host/`)

The host exists because Charter refuses every request a browser makes (an `Origin` or `Sec-Fetch-*` header), which is
a deliberate security property of Charter. It is a transport adapter:

- It **serves** the built web UI and **forwards** `/api/charter/*` to Charter's `/api/v1/*`. The address of a pack, an
  activation or an artefact of either gives the page, also when an id holds a dot or ends like a file name. Any other
  address that ends like a file and has none is a 404, also one with an encoded slash or backslash. A new page whose
  address holds an id needs its shape in `host/src/server.mjs`.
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
- **A list keeps its length.** Read again, a paged list brings as many rows as the person had loaded, in no more
  requests than before; an activation's list asks for all of them at once, at most 200 in one request. The old rows
  stay until all new ones are in, so rows from before and after a change never mix. When a later part cannot be read,
  what came is shown with the reason below it, and the button there reads on or, as said below, starts the list over.
  Another filter, pack or activation starts with the first page.
- **The focus is not lost.** When the answer takes away what had it, such as the button that asked, it goes to the
  section, or to the button that asks again now. The page does not scroll, and focus that is elsewhere is left alone.
  In the list of an activation it goes to the row that is there now, and the page scrolls to it.
- **The next page of a list is asked for in place.** Below the list stands one button. It stays while the page is read,
  and so does the reason when the page could not be read before. When rows come, focus that was on the button goes to
  the first of them.
- **A list that Charter does not continue starts over.** Charter refuses the cursor of an activation's list for good
  once the activation or one of its packs has changed. The page sees only a `400` without a code, which can have other
  reasons, and never goes by the detail. So it says that Charter does not continue the list from here, on an
  activation also that a change may be the reason, and the button reads the list from its first page: the rows shown
  and one page more. Once they are in, the rest of the page of the activation or pack is read again as well. If Charter
  cannot be reached for that, "Try again" goes on with it, and another choice ends it. After every other failure the
  button asks for the same page again. Nothing is asked for without a press.
- **The list of a pack holds one revision.** Charter goes on with this list after a change, so the page looks itself
  before it adds a later page. The fingerprint that comes with each page covers all packs: the same one means that
  nothing changed. After another one, or without one, the page reads the pack, and its revision decides. When that is
  another one, or the revision of the first page is not known, no row is added. The page says that the pack may have
  changed, and the list starts over as above. When the pack cannot be read, the reason is shown and the button asks for
  the same page again. When the facts do not show the revision of the first page, the pack is read once more at once.
- **A list of another revision than its page is said.** A filter reads the list alone, and facts and list can also be
  changed between their reads. So each time a list was read from its start, the page compares it with what stands above
  it: on an activation by the revision and governance fingerprint that come with both, also with the revision of the
  stored document, which a write names; on a pack by the fingerprint of all packs, and by reading the pack once when
  that differs or is missing. When they differ or it cannot be found out, a note between filter and list says that they
  may not match, and its button reads the whole page again. The page does not do so by itself: a choice not yet saved
  could be lost, or a write could name a document that the person has not seen. The note stays while something cannot be
  read. Only when a pack's fingerprint is missing, and its facts were not there before the list was asked for, nothing
  is asked and nothing is said.
- **A refusal is not the end.** A refused section can be read again from where it stands, as an unavailable one can.
- **The facts at the top of an activation say why they are missing.** Its revision, governance fingerprint and counts
  are one read. When it fails, the reason stands there, with a button for that read alone. When the activation could not
  be read for the same reason, the Document section gives it, and the top only points there. Where the reason belongs is
  known only once both reads are answered. Until then the top keeps what is still true: facts that are there stay, and
  once their own read has failed they carry the note that Charter is being read again; a reason that stands there stays,
  or gives way at once to a new one; the words that point to the Document section stay while it says the same. Otherwise
  the top says "Loading". Facts whose own read has not failed have no note when they are read again, because it would
  move the whole page.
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
- No list of kinds that decides which names are links or what a Kind filter offers. An artefact's name in an
  activation's list is a link only when Charter's answer for it carries the link to read it; the page it opens is Pack
  Composer's own. A pack's Kind filter offers only the kinds whose list Charter links. Both Kind filters show and send
  a kind's `artifactKind`, the word Charter's lists take, not its `kind`.
- No pack-source authoring.
- No repair of an activation Charter cannot serve: its read is refused with `500` or `422`, for example because a pack
  it builds on is gone. It can only be deleted. The page asks for Charter's list, which reads no pack, and the delete
  names the revision that the list gave and the confirmation showed: the one write to an activation that does not name
  an entity tag the page read. Without a revision nothing is deleted, and the page says so. `If-Match: *` is never sent.
- No pack-source repository. A pack can be changed here as a **draft**: unsaved state of the page, in one browser tab,
  never in the host, in browser storage or in Charter. The person can save it as a file. Where a pack has a repository,
  that stays its source, and the saved file is meant to go there.
- No shared component package, federation or composition host yet: one Angular application, with feature folders.
