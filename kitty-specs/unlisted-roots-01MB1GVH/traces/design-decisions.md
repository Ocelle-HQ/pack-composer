# Tracer: design-decisions

One entry per finding: `YYYY-MM-DD · actor · <text>`.

---

2026-12-29 · orchestrator · Stacked on the mission on refused packs: both change the lines around the chooser, and its tests pin that no chooser is there without packs on offer. The chooser moves out of the block of the offering's answer, so that a failed read does not drop an unsaved choice.

2026-12-29 · orchestrator · The lost choice (#52) is kept, not only announced: the section and its boxes stay while a read fails, and the stored packs stay those last read of the same activation. It took no more code than a message would have.
