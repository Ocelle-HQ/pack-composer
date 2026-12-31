# Tracer: tooling-friction

One entry per finding: `YYYY-MM-DD · actor · <text>`.

---

2026-12-29 · orchestrator · A requirement added after finalize-tasks (FR-009, for an issue that came in later) gets no row in the acceptance matrix. The row was added by hand as pending and its verdict recorded with the command.

2026-12-29 · orchestrator · The open branches conflict with each other when merged together, before this change comes in. The checks on the merged tree rest on a merge resolved by hand, used the same way with and without this change.
