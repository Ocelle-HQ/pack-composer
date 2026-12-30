# Tracer: design-decisions

One entry per finding: `YYYY-MM-DD · actor · <text>`.

---

2026-12-29 · claude · The page says that list and facts may not match and offers one button. Reading the facts again by itself could lose a choice of packs, or let it be written over a document that nobody saw.

2026-12-29 · claude · One rule compares every first page of a list, not only one after a filter. For a pack, a later read counts only when the facts were there before the list.

2026-12-29 · claude · The base keeps a test that a list of one page, without a source fingerprint, asks nothing about the pack. The orchestrator allows changing that one expectation if this mission alters it on purpose. By rule 2 of the plan a first load without a fingerprint asks nothing, so it may stay as it is: to be checked on the final code, and changed only if it must.

2026-12-29 · claude · The comparison on a pack is an Angular resource. The first version kept effect, finding and guard by hand; the landing review showed the same behaviour with less code.
