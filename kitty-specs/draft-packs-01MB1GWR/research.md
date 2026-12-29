# Research: what Charter really answers

Measured on 29 December 2026 with the released `service-v0.1.0-rc.10` jar (SHA-256 checked) on Java 25, an empty configuration root and registration switched on. The packs are the 19 of Open Packs `v0.4.0`, the release proven against rc.10. All registered.

## R1. A held pack cannot be read back completely

Every read the API links to was followed for four packs (`java` 17 reads, `foundation` 226, `testing` 46, `quality-assurance` 77) and compared with the source.

| Part of the pack | Read back through the API |
|---|---|
| Directive, tactic, procedure, styleguide, paradigm, agent profile, glossary | Every value the tactics below do not name is found, in the API's own shape (camelCase names, other nesting, defaults filled in), not as the file |
| Three tactics of `foundation` | `basis` of their considerations is missing |
| Toolguide | Complete but for `guide_path` |
| Mission type | Complete but for the companions' paths |
| `README.md` of the pack, asset payloads | Byte for byte |
| Templates | Complete (the only files missing are the ones Charter does not hold) |
| Anti-pattern (30 in `foundation`, 34 in `testing`, 5 in `java`) | **Never served** |
| Guard, lifecycle, `facets.yaml` | **Never served** |
| Relations (`drg/fragment.yaml`, `*.graph.yaml`) | Only per item, as relation and target. **`when`, `reason` and the nodes are missing** |
| `pack.yaml` | Name, version and id; **dependency ranges are missing** |
| Comments, key order | Gone everywhere |

Because a registration replaces the whole pack, a draft made from these answers would delete what it could not read. On `java` that is 5 of its 9 items. **A draft cannot start from what Charter holds until [#919](https://github.com/open-kitty/spec-kitty-charter/issues/919) is built.** `main` (69fb6a8d1) adds one read, for event registries, and does not change this.

What Charter stores is good news for #919: the stored files are the uploaded bytes, comments included. Only files it does not hold are gone (`agent_profiles/README.md`, `missions/**/README.md`, `.gitkeep`). The pack's own `README.md` **is** held; the maintainer's example of a file left out does not hold for the one at the root.

## R2. Archives

- A tar writer of about 20 lines and the browser's `CompressionStream` give an archive Charter accepts. Sent under a held id with unchanged files, all three packs tried (`java` 15 kB, `foundation` 404 kB, `spec-kitty-internal` 441 kB) were judged `unchanged` in 0.3 to 0.6 s. Two builds gave the same bytes. The tar is the same everywhere by construction; the gzip layer may differ between browsers.
- The top folder may have any name, or be missing. A zip is accepted too.
- Charter's limits: 32 MiB packed, 32 MiB unpacked, 10,000 entries, paths of 4,096 bytes, path characters `A-Z a-z 0-9 . _ -`. It refuses links, `..`, absolute paths, two paths that differ only in case, and duplicates, each by name.
- Open Packs publishes each pack as such an archive.

## R3. How problems are worded and located

`pointer` below is what Charter gave. Each was provoked on a copy of `java`.

| Broken | Code | Pointer | Detail |
|---|---|---|---|
| Required field missing | `artifact_schema_error` | the file only | `missing 'title'` |
| Unknown field | `artifact_schema_error` | the file only | `unknown key 'not_a_field'` |
| Value not allowed | `artifact_schema_error` | file `#/scope` | `'scope' has an unsupported value 'nonsense'` |
| Nested field missing | `artifact_schema_error` | file `#/mode-defaults/0` | `missing 'use-case'` |
| YAML that cannot be read | `unreadable` | the file only | `while parsing a block mapping`, without a line |
| Guide missing | `companion` | the missing file | `missing` |
| Relation between the wrong kinds | `relationship_endpoint_not_allowed` | `drg/fragment.yaml#/edges/0` | names both kinds |
| `pack-manifest.yaml` not matching | `manifest_stale` | the manifest | names the file that changed |
| Reference to an item that is not there | `pack_reference_artifact_missing` | none, no violations | names the reference, not the file that writes it |
| Reference to a pack not depended on | `pack_reference_pack_missing` | none | the same |
| Dependency not held | `pack_dependency_unknown` | none | names the descriptor id |
| Same or older version with other content | `pack_version_conflict` (409) | none | names both versions |
| Changed descriptor id | `validation_failed` | none | names both ids |
| Descriptor id held under another pack id | `registration_conflict` (409) | none | names the holder |
| Two items with one id | `pack_unreadable` (**500**) | none | names both files |

- **Problems come in stages.** Broken files are reported together, but version, dependencies and references are judged only once every file is good. A person may need several rounds.
- **Accepted without a word:** an `id` that differs from its file name; a graph node or edge left behind by a removed item; an item without a graph node.
- A file Charter does not hold is named in `diagnostics` as `file_not_held`.
- With a reading token, the dry run answers `403 scope_missing`, naming `offering:publish`. After a restart a registration's status is gone (`registration_not_found`).
- `pack-manifest.yaml` is optional. With it left out, Charter derives the same revision. With it kept, every edit makes it stale and refused.

## R4. What a replacement does to activations

One activation selected a profile of a small pack; another did the same and pinned version 0.2.0. The pack was then replaced by 0.3.0 with only the profile's `purpose` changed.

- **Both answered the new text at once.** The pinned one too, since only one version is held (Charter ADR-0085).
- **Charter's `activationsAffected` was empty**, in the dry run and in the registration. By contract it lists only activations whose *set* of items in force changes. Removing the profile listed both.

A page that repeats "no activation affected" would mislead. It has to say what the list means.

## R5. Editing YAML without disturbing it

On the 858 YAML files of Open Packs, with the `yaml` package (2.9.0, ISC, no dependencies, 30 kB compressed):

- Writing a file anew from its parsed form leaves 328 files as they were and changes 29,207 lines in the rest. Not acceptable.
- Replacing only the bytes of the value that changed: 819 of 819 correct. Adding a list item 510 of 510, removing one 510 of 510, adding a field 853 of 853, changing a nested value 390 of 390. "Correct" means: read again, the file holds exactly the intended values. Every other byte is untouched by construction.
- 69 files hold comments, 3 use anchors.
- `js-yaml` gives neither positions nor comments.

## R6. Checking shape in the browser

- All 747 items of Open Packs with a schema pass Charter's published schemas, so the schemas raise no false alarm there.
- The host's page policy (`script-src 'self'`) blocks code made at run time, which is how Ajv works by default (tried in Chromium). Validators generated at build time work: ten schemas give 512 kB, 44 kB compressed. The schemas themselves, which a form needs, are 11 kB compressed. All of it can load with the draft pages only.
- The schemas are not served by Charter. They are published with each packs contract; `/info` names the version a Charter reads (`packsContractVersion`, here `0.1.0-rc.5`).
- **Licence:** up to `service-v0.1.0-rc.13` they are MIT, as this repository is. Charter's `main` is EUPL-1.2 since 27 December 2026. Copying a later version in needs the maintainer's word.

## R7. Agent profiles

- Required: `profile-id`, `name`, `role`, `purpose`, `specialization.primary-focus`. The rest is optional. The schema is closed.
- A profile names directives, tactics, toolguides and styleguides in `*-references`, each with a `rationale` (a directive also with `name`). An item of another pack is written `<pack>::<id>`; its pack has to be in `depends_on`.
- Such a reference is **not** a relation. With only the reference, Charter's references read of the profile is empty; with an edge in the graph document it lists it. ADR-0064 says the two answer different questions: what the profile is handed, and how two artefacts relate.
- Open Packs, 33 profiles, 194 references: 160 also have an edge (155 `requires`, 5 `suggests`), 34 have none. Seven profiles build on another (`specializes_from`, an edge only).
- 24 different roles are used; the schema accepts any slug. `generic` and `operator` are reserved.

## R8. What the maintainer said

Read on 29 December 2026: pack-composer #6 and #7, charter #918 and #919. The answers are as handed over. #918 leaves open: the scope, job or answer at once, whether a draft is judged alone or with held packs, and what it changes in ADR-0075 decision 9. #919 asks that the downloaded archive registers again as `unchanged`.

Wayfinder has one more line that matters here (keystone dispositions, Q2): "A locally modified pack should not misrepresent itself as an unchanged upstream release."

## Not verified

- Firefox and Safari: compression, download and the question before leaving.
- Archives made by other tools (macOS `tar` with its extra headers, `git archive`).
- Draft sizes above 0.5 MB in the browser.
- Whether #918 and #919 will look as assumed.
