# Tracer: approach

One entry per finding: `YYYY-MM-DD · actor · <text>`.

---

2026-12-28 · claude · Grounded on Charter's contract and source: preconditions are judged against the pack id; a replace keeps the descriptor id (validation_failed), and a new pack may not take a stored descriptor id (registration_conflict).
2026-12-28 · claude · Checked end to end with a locally built Charter, the host and the built page in a browser: all row kinds, a real 412 followed by the new revision, a real 422 and 409, and a real 503 with Retry-After. axe reports the same two findings before and after, both outside this change.
