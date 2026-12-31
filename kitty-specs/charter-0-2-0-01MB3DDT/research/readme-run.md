# README's commands, run as written

In an empty directory: the jar of release `v0.2.0` and its checksum as Charter's guide says, a new clone of this branch at `b1c2a09a`, the commit before the repair, and the commands of README's "Running locally" and of its text on registration. Packs were registered with "Register" on the Register page.

| `OPEN_PACKS_RELEASE` | Hosts Charter may fetch from | What happened |
|---|---|---|
| `v0.3.0`, README's old example | `github.com`, `release-assets.githubusercontent.com`, `objects.githubusercontent.com` | The page lists 19 packs. `foundation` is refused: `422 validation_failed`, "The pack cannot be registered: 1 fault(s), the first at pack.yaml#/schema_version" |
| `v0.6.0` | `github.com` alone | All eight packs are refused: `422 pack_source_refused`, `host_not_allowed` |
| `v0.6.0`, the new example | `github.com`, `release-assets.githubusercontent.com` | `foundation`, `writing`, `testing`, `refactoring`, `architecture`, `analysis-research`, `planning-analysis` and `general-purpose` are registered and stand on the Offering page |
| `v0.4.0` | the same two | `foundation` and `testing` are registered: 0.2.0 takes this release too |

Each row began with an empty configuration root.

## The other commands

- The token, the start of Charter, `npm ci`, `npm run build` and the start of the host work as written. The page opens on `http://127.0.0.1:4310/`.
- README says that Charter's https source must be on "for the archive's host". That is not enough: GitHub sends the download on to a second host, as the second row shows. `claude/17-https-allowlist` repairs that paragraph and names both hosts, so it is left to that branch.
- That branch gives the command for `service-v0.1.0-rc.10` and Open Packs `v0.4.0`. Once both are in, its command needs the jar of 0.2.0, and its paragraph on `v0.4.0` is true for rc.10 only. The two merge without a conflict, so git does not point to it.
- Without `OPEN_PACKS_RELEASE` the host takes the latest release. That was not seen: GitHub's API answered `403` where this ran. The page said so.

The old release also stood in the host's message for a value that is no release tag (`host/src/config.mjs`); it changed too. In `host/test/index.test.mjs` it is test data for the address of a release, and stays.

## Review

A reviewer who had not written the change ran the four rows again with a Charter of their own and got the same. They also saw rc.10 refuse `foundation` of `v0.6.0` and take `v0.4.0`, so README now says at the example which release goes with rc.10. The paragraph on the hosts stays with `claude/17-https-allowlist`.
