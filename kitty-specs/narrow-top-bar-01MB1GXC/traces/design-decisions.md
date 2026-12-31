# Tracer: design-decisions

One entry per finding: `YYYY-MM-DD · actor · <text>`.

---

2026-12-29 · claude::implementer-ivan · The bar stays only from 46rem of its own width, where it is one row of a fixed height. A fixed height is what makes one scroll padding right at every width. 42rem and 48rem were tried: the first gave a fixed bar of two rows, the second freed the bar at 768 px beside a scrollbar.

2026-12-29 · claude::implementer-ivan · The classes that let the tabs wrap stand in the directive, not in listVariants, because the paginated list uses that and must scroll.
