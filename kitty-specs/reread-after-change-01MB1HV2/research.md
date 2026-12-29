# Research: A change during a re-read is read again

Checked on upstream `main` at `8d72e3f`.

## The defect is real

`charterResource` hands `reload()` to Angular's resource. That does nothing and returns `false` while its status is "loading", and a reload under way has that status too, as has the first load. Load, `reload()`, and `reload()` again before the answer give 2 reads, not 3.

Between the answer and the moment Angular takes it in, a few microtasks pass in which `reload()` is dropped as well. A flag checked by the loader alone would leave that gap.

## What a stopped request does

- The port takes no signal, so nothing stops a request once it is sent. Its answer is only ignored.
- The host ends its request to Charter when the browser closes the connection, and gives up after 60 seconds without traffic (`host/src/server.mjs`). Stopping would work there, but needs the signal in every read of the port, the adapter and the fixture.
- A browser keeps about six connections to one host over HTTP/1.1. One "Read again" on an activation sends 7 requests already.

## Requests counted

Fixture port with held answers; the counts are of requests to the port after the first load.

| Case | Before | After |
|---|---|---|
| Activation, "Read again" once | 1 each of activation, packs, tensions, skipped; 2 effective; 2 presets | the same |
| Activation, "Read again" 5 times during one read | 1 each; 6 effective; 2 presets | 2 each; 7 effective; 3 presets |
| Activation, a change with nothing under way | 1 each; 2 effective; 2 presets | the same |
| Connection, once / 5 times | 1 each / 1 each | 1 each / 2 each |
| Registration, offering read again once / 5 times | 1 / 1 | 1 / 2 |

The five effective reads of five presses come from `pagedList`, which starts anew at each press. That is older than this change.

Two presets reads for one "Read again": the list of packs is built anew when the packs begin to be read again and when they are in, and each new list counts as another choice. Older than this change too, and not made worse for one press.

## Users of `charterResource`

| User | Asks again | Relied on the drop? |
|---|---|---|
| `ActivationState` | "Read again", "Try again", after a change | no |
| `RegistrationState` | after a finished or stale registration, `submit` without a known revision, "read again" | no |
| `ConnectionState` | "Read again", "Try again" | no |
| Offering, pack, artefact, new activation, activations, effective artefact | "Try again" | no |

No effect calls `reload()`, so no loop can arise. What depends on another read (presets on packs, body on effective, revisions on offering) looks at the view, which does not change again while it is refreshing.

## Not known

- How often a real Charter is slow enough for this. The defect was shown with held answers.
