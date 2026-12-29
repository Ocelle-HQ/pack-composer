# Research

- Angular's `[innerHTML]` sanitiser keeps `class`, `title`, `align`, `start` and `aria-*`, and drops `data-*` and `<input>`. So a class from pack text takes effect, and a real check box would never show.
- The built stylesheet holds `.fixed`, `.inset-0`, `.z-50`, `.hidden`, `.sr-only` and `.opacity-0`.
- `marked` 18 puts a `checkbox` token first in a tight item and inside the first paragraph of a loose one; an item with a second paragraph gets it before the first. `- [ ]` without text is no task.
- `marked`'s text renderer answers unescaped source text for a description; escaping is up to the caller.
- An unclosed raw tag (`<p title='`) swallows the HTML that follows it, up to the next quotation mark. The mark must therefore be removed from the whole output, not only from `class`.
- Security of the design was tried with 65 chosen and about 46,500 generated inputs in Chromium and jsdom: no class from the text, no mark in the output.
