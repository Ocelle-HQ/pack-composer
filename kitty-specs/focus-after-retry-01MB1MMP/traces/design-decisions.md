# Tracer: design-decisions

One entry per finding: `YYYY-MM-DD · actor · <text>`.

---

2026-12-29 · claude · A section takes the focus itself, not its heading: headings stand sometimes in the content, sometimes above it, sometimes nowhere.

2026-12-29 · claude · What stands below a list became one organism, instead of "Load more" inside the frame: a frame hides its content while it loads.

2026-12-29 · claude · The frame watches its whole content when that goes. A review of the tasks found the case: the list is read anew while the focus is on "Load more", and that read fails.

2026-12-29 · claude · The frame looks in ngOnChanges, not in an effect, and acts in the last phase of the drawing. Two reviews found the cases: content that the page removes itself, and a list that stays but loses the row with the focus.
