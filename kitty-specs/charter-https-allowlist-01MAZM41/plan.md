# Implementation Plan: Charter's https allowlist for registering from the Open Packs index

**Branch**: `claude/mission-17-https-allowlist` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)

## Summary

The paragraph on registration in the README's "Running locally" section gets the two hosts, a start command to copy, the reason for the second host, and the versions it was tested with. Everything it says today stays true and stays there.

## Technical Context

**Language/Version**: Markdown
**Primary Dependencies**: none
**Storage**: N/A
**Testing**: A script follows the README in order on an empty configuration root: step 1, stop it, the new Charter command, the host command, all taken from the README; the Register page is then used in Chromium. Merges are tried with the five open branches
**Target Platform**: README on GitHub
**Project Type**: web
**Performance Goals**: N/A
**Constraints**: One section of one file
**Scale/Scope**: About 20 lines

## Charter Check

- PC-001, PC-002: the page is not changed; Charter's words stay as they are.
- PC-009: there is no behaviour to test red first. Runs B and C of the evidence show the refusal with either host missing; NFR-001 shows the documented command working.
- PC-010: this mission is the documentation. PC-011: no paths or names. PC-015: smallest change. No violation.

## Project Structure

```
README.md    # "Running locally", the paragraph on registration after the table of variables
```

**Structure Decision**: The text stays where the reader already finds the subject, after the table that has `OPEN_PACKS_RELEASE`. Step 1 keeps its command without registration: it is all that browsing needs.

## Design

- The existing paragraph is kept: what registration needs, that Charter fetches the archive, and that an upload works instead. It is split where the command goes.
- The Charter command repeats the `java` command of step 1 and adds three settings: registration on, https source on, both hosts. It takes the place of the Charter of step 1, which holds the same port, in the same directory and with the same `charter.token`. The line that makes the token is not repeated: the host reads the token when it starts, and a new one would not match.
- The reason in one or two sentences: Charter checks the host again on every redirect; GitHub redirects a release download to the second host; GitHub can change it, and then Charter refuses with `host_not_allowed`.
- The versions: `service-v0.1.0-rc.10` with Open Packs `v0.4.0`. The host lists the latest release unless told otherwise, and rc.10 refused `foundation` of `v0.6.0`, the latest at the time. So a second command starts the host with `OPEN_PACKS_RELEASE=v0.4.0`.

| Alternative | Why not |
|---|---|
| Put the settings into the command of step 1 | Everyone would open Charter to downloads, also to browse only |
| Name the pair rc.13 and `v0.6.0` too | Registration works with it (run E), but the interface is written for rc.10 and the README asks for rc.10 |
| Only name the hosts, without a command | The issue asks for something that works when copied |
| Name the release host in a note below | Without it nothing works; it belongs in the command |

## Implementation Concern Map

### IC-01 - README

- **Purpose**: Say how to start Charter for the index.
- **Relevant requirements**: FR-001, FR-002, FR-003, FR-004, NFR-001, NFR-002, C-001, C-002
- **Affected surfaces**: `README.md`
- **Sequencing/depends-on**: none
- **Risks**: A conflict with pull requests 21 and 22; a command that works only with the versions tested.
