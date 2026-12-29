# Evidence: which hosts Charter's https allowlist needs

Recorded on 2026-12-29, on Linux x64 with Eclipse Temurin 25.0.5+8, Node 22.24.0 and Chromium 151, with a direct
connection to the internet. Pack Composer was built from upstream `main` at `8d72e3f`. Both service jars matched the
release's `SHA256SUMS` and its build attestation.

## Answer

`charter.pack-sources.https.allowed-hosts=github.com,release-assets.githubusercontent.com`

## Method

Each run started Charter on a new, empty configuration root with
`--server.port=18080 --charter.registration.enabled=true` and the settings in the table, then the host, then the
Register page in a real browser. Preview was pressed first, then Register. Both gave the same answer in every run.
The full settings, answers and page text are in [runs.json](runs.json).

"On" is `--charter.pack-sources.https.enabled=true`; the hosts are the value of
`--charter.pack-sources.https.allowed-hosts`.

| Run | Service | Open Packs | https source | Allowed hosts | Packs | Answer |
|---|---|---|---|---|---|---|
| A | rc.10 | v0.4.0 | off | none | `foundation` | `503 pack_source_unavailable`: "The https_archive source is switched off: set charter.pack-sources.https.enabled=true (env CHARTER_PACKSOURCES_HTTPS_ENABLED=true)." |
| B | rc.10 | v0.4.0 | on | `github.com` | `foundation` | `202`, then refused `422 pack_source_refused`: "host_not_allowed: The host is not on the allowlist of this kind of source." |
| C | rc.10 | v0.4.0 | on | `release-assets.githubusercontent.com` | `foundation` | as B, word for word |
| D | rc.10 | v0.4.0 | on | both | `foundation`, `testing` | `202`, then succeeded; both 4.0.0, `registered`, in the offering |
| E | rc.13 | v0.6.0 | on | both | `foundation`, `testing` | `202`, then succeeded; both 5.1.0, `registered`, in the offering |
| F | rc.10 | v0.6.0 | on | both | `foundation` | `202`, then refused `422 validation_failed`, 8 faults in the pack's files |

Screenshots: [A](run-a.png), [B](run-b.png), [C](run-c.png), [D](run-d.png).

## B is refused for the redirect, C for the first address

Charter gives both refusals the same words and does not name the host. A control on rc.10 tells them apart, with an
asset name that does not exist, which github.com answers with 404 and no redirect:

| Allowed hosts | Existing asset | Asset that does not exist |
|---|---|---|
| `github.com` | `host_not_allowed` after 293 ms | `502`: "The source could not be read: the upstream failed." |
| `release-assets.githubusercontent.com` | `host_not_allowed` after 3 ms | `host_not_allowed` after 1 ms |

So with `github.com` allowed, Charter does reach github.com, and refuses only where it is redirected. The source of
rc.10 says the same: `GuardedHttpsExchange` checks the allowlist before the first request and before each redirect it
follows. GitHub answers with one redirect, to `release-assets.githubusercontent.com`, for v0.4.0 and v0.6.0.

## F is not about the allowlist

Charter fetched the archive and then refused its content. rc.10 reads packs contract `0.1.0-rc.5`; the packs of v0.6.0
use keys and values it does not accept. The host lists the latest Open Packs release unless `OPEN_PACKS_RELEASE` is set, so with
rc.10 the release has to be named.

## Do the page's words make sense?

- A: yes. It names the property to set.
- B and C: partly. The page shows Charter's words as they came. They do not say which host is missing, and in B the
  address shown is on the allowed host.

## Attempts that do not count

Three runs were repeated on a new root because of the test script, not because of Charter or Pack Composer: A (it read
the panel of the previous action), B (Charter started slowly while the disk was busy) and F (it waited for a success).

## Earlier record

Charter's repository records the same on service rc.6 with both hosts allowed:
`.kittify/evidence/01MA9D5C6J4GJKEXF6NQ03F984/evidence.md`, row C11.

## The README's commands, followed in order (T002)

On commit `bbbd544`, in a new folder that held only the rc.10 jar, a script took every command from the README and
filled in only `<path to charter.token>`: step 1 of "Running locally" (token and Charter), stop, the new Charter command,
then the new host command from the repository root. On the Register page in Chromium, `foundation` and then `testing`
were registered: both `succeeded`, outcome `created`, 4.0.0 and `registered` in the offering. No host was running before
the new host command, so stopping it was not part of this run.

## Merges with the open branches (T003)

Tried in memory with `git merge-tree` on commit `bbbd544`:

| Branch | Pull request | Commit | Result |
|---|---|---|---|
| `claude/18-registration-display` | 21 | `9b37023` | no conflict |
| `claude/15-axe-checks` | 22 | `4053d64` | no conflict |
| `claude/16-test-gaps` | 23 | `d9e075e` | no conflict |
| `claude/explorer-fixes` | 29 | `4686a20` | no conflict |
| `claude/markdown-fixes` | 30 | `b806dec` | no conflict |
| all five, one after the other | | | no conflict |

## Landing check

After the review of WP01 only the README's prose changed, not its commands. On the final text, commit `ba737c6`, T002 and
T003 were repeated with the same results: both packs registered, no conflict.

- Upstream `main` is still `8d72e3f`. The issue is still open, and no open pull request covers it.
- From a clean `npm ci`: the web UI builds without a budget warning, 77 web UI tests and 20 host tests pass. This was
  run on `bbbd544`; only `README.md` and this record changed after it.
- No page changed, so axe was not run.
- A fresh reviewer (architect-alphonso) approved the final text. One minor finding was left: a person who gave the host
  a scoped token finds `<path to charter.token>` in the new host command. It is the placeholder of step 3, and
  registering needs a token with `offering:publish`, as the paragraph says first.

The commit ids in this record are those of the mission branch.
