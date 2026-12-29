# Tracer: design-decisions

One entry per finding: `YYYY-MM-DD · actor · <text>`.

---

2026-12-29 · claude · One larger page instead of page by page: the contract allows 1 to 200 rows, and an activation's cursor is refused after a change, so a re-read starts at the first page anyway.

2026-12-29 · claude · After a refusal half-way the button reads the whole list again, because the cursor can be refused for good. Three reviews led there: the button must not lead nowhere, and must keep the reason and the focus.

2026-12-29 · claude · The button starts the list over only after a 400 without a code, as Charter answers a cursor of another state. After any other refusal the cursor is still good, and starting over could take the rows away. This narrows the entry above.
