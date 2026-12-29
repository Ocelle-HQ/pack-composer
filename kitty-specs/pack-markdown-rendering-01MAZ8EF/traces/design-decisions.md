# Tracer: design-decisions

One entry per finding: `YYYY-MM-DD · actor · <text>`.

---

2026-12-28 · claude · Classes are told apart by a random mark per call, written by the renderer and taken out after sanitising. Tried and broken: stripping class per HTML token, and a list of allowed class strings. Rejected: assigning classes by tag name, which would restyle raw HTML and lose the fence language. About 46,500 hostile inputs in a browser and jsdom brought no class through.

2026-12-28 · claude · Tasks read 'Done:' and 'Not done:' as words: no colour, icon, font or hidden text needed, and Angular would drop a real check box. A raw HTML img or input stays out of scope.

2026-12-28 · claude · A fence keeps its language-… class: existing tests ask for it, it is one token with a fixed prefix, and no style uses it.

2026-12-28 · claude · Accepted as they are: emphasis inside emphasis keeps its inner marks in an image description, descriptions of adjacent images are joined, and the state of a task with several paragraphs stands on its own line.

2026-12-29 · claude · A later landing pass approved the change with two notes. Folded: docs/architecture.md now says that only a Markdown image leaves its description and that an image written as raw HTML is dropped with its description, which the specification puts out of scope.

2026-12-29 · claude · Accepted as it is: in an image description, an entity inside a code span or after a backslash is decoded, so a description that spells out &lt;b&gt; that way shows <b>. It is escaped on output, so no markup comes from it.
