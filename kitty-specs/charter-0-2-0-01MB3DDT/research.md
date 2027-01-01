# Research: Work with Charter 0.2.0

The comparison of both contracts is [research/inventory.md](research/inventory.md). This page holds what the design rests on, asked of the running services `0.2.0` and `0.1.0-rc.10`.

## R1 - What each version answers for an item

| Request under an activation | 0.2.0 | rc.10 |
|---|---|---|
| `directive/DIRECTIVE_001/meta` | 200, the standing | 404, no code |
| `directive/DIRECTIVE_001` | 404, no code | 200, the standing |
| `directive/NOPE/meta` | 404 `artifact_not_found` | 404, no code |
| `directive/NOPE` | 404, no code | 404 `artifact_not_found` |
| `asset/<id>/meta` | 404 `kind_not_found` | 404, no code |
| `asset/<id>` | 200, no state | 200, no state |
| `anti_pattern/<id>/meta` | 404 `kind_not_found` | 404, no code |
| `anti_pattern/<id>` | 404, no code | 404 `kind_not_found` |
| `mission_type/<id>/meta` | 200, the standing | 404, no code |
| `mission_type/<id>` | 200, the envelope, no standing | the same |
| any of them in an activation that is not stored, `/meta` | 404 `activation_not_found` | 404, no code |

A refusal without a code is `{"title": "Not Found", "status": 404}` in both.

## R2 - Items of the list

With `general-purpose`, 0.2.0 lists 451 items: 276 link `meta` and `artifact`, 30 link `effective-artifact` too, 145 (anti-patterns) link nothing.

## R3 - Scopes

With `activation:read` alone both versions answer an item's standing and refuse the pack's read of it with `403 scope_missing`, which names `offering:read`.

## R4 - Completeness

Only two answers can be `partial` in 0.2.0: the offering, exactly when it holds a refused closure, and `getPackArtifact`, exactly when it carries `diagnostics`.
