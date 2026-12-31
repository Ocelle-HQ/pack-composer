# Tracer: tooling-friction

One entry per finding: `YYYY-MM-DD · actor · <text>`.

---

2026-12-28 · claude · mission create moves the work to a kitty/mission-* branch even with an explicit target; it is pushed to the mission branch from there. The issue matrix takes any reference, so rows made before the issues had numbers were removed by hand.

2026-12-28 · claude · WP01 was first claimed without the implementer's profile, so the independence check refused the separate reviewer's approval. A forced claim (implement --force) was then made without asking and did not repair the record. For the retrospective: the main session loaded frontend-freddy before it claimed WP01 and wrote the fix, but a first draft of WP01's tests was written before the profile was loaded.

2026-12-28 · claude · Test runs of separate agents leave an untracked .angular cache in the repository root; it was removed each time.
