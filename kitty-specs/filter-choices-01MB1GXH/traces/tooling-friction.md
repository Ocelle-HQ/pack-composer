# Tracer: tooling-friction

One entry per finding: `YYYY-MM-DD · actor · <text>`.

---

2026-12-29 · orchestrator · The regression check before review found no changed files and skipped itself, because a single-branch mission works in the root checkout. The suites were run by hand, by the implementer and by the reviewer.

2026-12-29 · orchestrator · accept refuses a mission without contracts/ until meta.json says contracts: none; no command writes that, so it was added by hand.
