# Inventory: Charter contract 0.2.0-rc.10 against 0.2.0, and Pack Composer

**Compared**: the tags `contract-charter-v0.2.0-rc.10` and `v0.2.0` of open-kitty/spec-kitty-charter, every file of `contracts/charter` and `contracts/_shared`, first by structure (paths, parameters, required members, types, enums, headers, scopes) with the prose left out, then the prose of what Pack Composer uses, and Charter's change log for rc.11, rc.12, rc.13 and 0.2.0.

**Tried**: both released services, side by side, checksums good: service `0.1.0-rc.10` with Open Packs `v0.4.0`, service `0.2.0` with Open Packs `v0.6.0`. In each the same activation `my-project` over `general-purpose` with the preset `minimal`; three tokens: every scope, `offering:read` with `activation:read`, and `activation:read` alone. The unchanged web UI (claude/readable-links) was opened in Chromium against both.

## What breaks

| # | What Charter 0.2.0 changed | What a person sees in Pack Composer today | Where the code stands |
|---|---|---|---|
| B1 | How an item stands is read at `…/artifacts/{kind}/{artifactId}/meta`. The old address answers only the kinds with a read of their own: agent profile, mission type, asset, skill, glossary, routing catalog. For the other six it is a `404` without a code. | The page of every directive, tactic, styleguide, paradigm, toolguide and procedure under an activation says "Not Found" and shows nothing. | `charter-http.adapter.ts`, `effectiveArtifact` (main and every branch) |
| B2 | An item of the effective list links `meta`; `effective-artifact` stays only for the kinds above. | Their names are plain text: 21 of the first 50 names are links, all of them agent profiles. | `effective-table.ts` (claude/readable-links only; main links every name) |
| B3 | Every artefact in the `Artifact` envelope, and other answers put together from parts, carry the new required member `completeness` (`complete` or `partial`). | Pack Composer takes an answer with one member beside the known ones as "the body". Now there are two. A mission type loses the layout of its steps, in its pack and under an activation. Every other kind, read from its pack, gets the heading "Content" instead of its own, a row "Completeness" and one more level of nesting. An agent profile and a skill under an activation had the heading "Content" with rc.10 already. | `artifact-body.ts`, `bodyMemberOf` (main and every branch) |
| B4 | The graph's nodes link `meta`, and `effective-artifact` only for the kinds above and for steps. | Nothing on main: it has no graph. In the graph view, directives, tactics and the like lose the way to their page, and the relations section does not find them. | `state/relations.ts`, `pageOf` (claude/5-graph-view only) |

B3 is not in the brief and not in the maintainer's comment. It touches more pages than B1.

## What changes what a person sees

| # | What Charter 0.2.0 changed | What a person sees | Where |
|---|---|---|---|
| S1 | A pack whose content cannot be read no longer refuses the whole offering (`500 pack_unreadable`). Charter answers `200`, `partial`, serves the other packs and names the broken one, and each pack that builds on it, in `refusedClosures`. A missing or unreadable `pack.yaml` still refuses the whole offering. | Offering page: better by itself, the refused pack is shown. New activation: the choice of packs misses the broken pack **without a word**; before, the page said why. If no other pack is held it says "Charter holds no packs", which is untrue. | New activation: `new-activation.page.ts`, `new-activation.state.ts` (main); done in claude/explorer-fixes. An activation's Packs tab: done in claude/refused-roots. Registration: done in claude/18-registration-display, which reads `refusedClosures`; on main the broken pack looks unheld, a registration is sent as "create only" and Charter refuses it with `412`, so nothing is replaced unseen. |
| S2 | `GET /info` has no `worktree`, no answer has the header `Charter-Worktree`. | The row "Worktree" is absent. It was optional in the code. | `connection.page.ts`; `host/src/server.mjs` passes the header on when it is there |
| S3 | The version is `0.2.0`, for service and both contracts. | The connection page warns "this interface was written for 0.2.0-rc.10". | `PINNED_CONTRACT_VERSION`, README |
| S4 | A mission type has a `meta` read with state, reason, policy, required, revision. | With B1 repaired, its page shows them. Today the rows are empty or say "no", with rc.10 and with 0.2.0. | B1; the empty rows with rc.10 are repaired by claude/mission-type-page |
| S5 | `SkippedReport` may hold `projectWideNotInForce`; a lifecycle edge has `actions` and may have `authority`; a state may have `incorporation`; an activation's document may have `projectWide` and `authoritySource`. | Shown as they come: these parts are rendered generically. Changing an activation's packs sends the unknown members back unchanged. | none needed |

## What changes nothing here

- **Scopes.** Charter's note says that a token with `activation:read` alone can no longer read the text of a directive, tactic and so on. Pack Composer never read it that way: it takes that text from the pack, which needed `offering:read` with rc.10 too. Both versions answer the same `403 scope_missing`.
- **Kinds.** `event_registry` is new and has no list in a pack, so no filter offers it.
- **Writes and registration.** Activation writes, exclusions, presets, registration and its status: no change of shape. New violation codes and details are shown as Charter gives them.
- `missingPacks` on a problem and a refused closure: the detail says it too; a refused closure shows it, a problem does not.
- Action and consultation contexts, profile selection, step prompts, vocabulary, asset lists: Pack Composer does not read them. Their changes (`listedInOwnRight`, `reachedBy`, `agentProfile`, the new shape of `requiredBy`) are without effect.
- The entity tags of effective reads move once. Pack Composer keeps no tag between visits.
- `charter.project-config-dir` is gone. README does not mention it.

## The open branches

| Branch | Needs a change for 0.2.0? |
|---|---|
| claude/5-graph-view | **Yes, B4.** Taking `meta` as it is would also read `/meta` as a step of a mission type. |
| claude/mission-type-page | No, it keeps working. With this mission a mission type has a state with 0.2.0, so its sentence in `docs/architecture.md`, "Charter answers a mission type without state…", holds for rc.10 only. |
| claude/8-parent-packs | Only words: README says rc.10 refuses packs of newer Open Packs and advises `v0.4.0`. 0.2.0 takes `v0.6.0`. |
| claude/6-drafts-open-edit-save | No. It writes and reads archives, not these answers. |
| claude/filter-choices | Only a comment that names rc.10. Its list of states is the same in 0.2.0. |
| the others | No. |

## Proposed scope

1. B1: ask for `meta`; where Charter does not serve it, ask the item's own read (an asset with 0.2.0, everything with rc.10).
2. B2: a name is a link when its item links `meta` or `effective-artifact`.
3. B3: `completeness` is not part of the body. `complete` is not shown; anything else is said above the body, because a part is missing.
4. S3: the version, README, `docs/architecture.md`, fixtures as 0.2.0 answers.

S1 needs nothing here: every page that it touches is repaired on an open branch. B4 stays out: its code is not on this base. A tried patch for it lies in the research folder.

## Questions

1. **Must rc.10 keep working?** Recommended: yes. One rule serves both ("ask `meta`, else the item's own read"), and assets need the second half with 0.2.0 anyway. The cost is one extra request per item page with rc.10. The connection page then warns on rc.10 that the interface was written for 0.2.0.
2. **What does a person see when the token lacks `offering:read`?** Recommended: what they see today. State, reason and pack are shown, and below them Charter's refusal, which names the missing scope.
3. **S1 on the page for a new activation?** Withdrawn: claude/explorer-fixes holds that repair already. With 0.2.0 it matters more than with rc.10.
4. **B4, the graph view?** Recommended: a small change in claude/5-graph-view when this branch is in, with the patch from here. Not in this mission.

## Possible with 0.2.0, not proposed

- Say who may take a lifecycle edge and what it does (`authority`, `actions`) in the mission type's layout.
- Show and edit `projectWide` and `authoritySource` of an activation.
- Show an event registry; show the guidance for a step, with why each item is listed.
- Name `missingPacks` in the view of a problem.
- Read glossary and routing catalog under the activation instead of from the pack, so that `activation:read` is enough for them.
