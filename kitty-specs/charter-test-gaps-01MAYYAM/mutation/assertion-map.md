# Assertion map: ui/markdown-content.spec.ts

Every `expect` of the old spec, in file order. New tests are named by group and title.

| # | Old assertion | Behaviour it protected | Now |
|---|---|---|---|
| 1 | h1 opening tag with its exact class string | level 1 is a styled `h1` | structure: "keeps a level 1 heading at its level"; styling: "styles every kind of element it writes". The exact class string went: it pinned styling names |
| 2 | `<h2 class="...">` | level 2 is a styled `h2` | "keeps a level 2 heading at its level"; "styles every kind of element it writes" |
| 3 | `<h3 class="...">` | level 3 is a styled `h3` | "keeps a level 3 heading at its level"; "styles every kind of element it writes" |
| 4 | `<h4 class="...">` | level 4 is a styled `h4` | "keeps a level 4 heading at its level"; "styles every kind of element it writes" |
| 5 | h5 with the level 4 class string | level 5 keeps its tag and is styled as level 4 | "keeps a level 5 heading at its level"; "styles every kind of element it writes". Level 5 may now look different from level 4: that is a styling choice |
| 6 | paragraph with a named class and its text | a styled paragraph, text intact | "gives one paragraph with the text intact for 'a paragraph'"; "styles every kind of element it writes". The named class went: it pinned a styling name |
| 7 | `ul` with a named class | unordered list, styled as such | "keeps the items of 'an unordered' list in order"; "styles every kind of element it writes"; "styles an ordered list differently from an unordered one". The named class went, and with it the one check of which marker a list shows: swapped or missing markers now pass, because telling them apart needs the styling names. The element itself is still checked, so the list keeps its meaning |
| 8 | contains `<li>` | list items exist | "keeps the items of 'an unordered' list in order" |
| 9 | `ol` with a named class | ordered list, styled as such | "keeps the items of 'an ordered' list in order"; "styles an ordered list differently from an unordered one". The named class went, and with it the one check of which marker a list shows: swapped or missing markers now pass, because telling them apart needs the styling names. The element itself is still checked, so the list keeps its meaning |
| 10 | `blockquote` with a named class | a styled quote | "keeps a quote as a block quote"; "styles every kind of element it writes". The named class went: it pinned a styling name |
| 11 | inline `code` with a named class and its text | styled inline code, text intact | "keeps inline code as code inside its sentence"; "styles every kind of element it writes". The named class went: it pinned a styling name |
| 12 | `pre` and `code` with named classes and the fence language | a styled code block that keeps its language | "keeps a fenced block and its language, with the content exact"; "styles every kind of element it writes". The named block class went: it pinned a styling name |
| 13 | contains `const x = 1;` | code content kept | "keeps a fenced block and its language, with the content exact" |
| 14 | contains `<table class="` | a styled table | "puts headers and cells of a table in order"; "styles every kind of element it writes" |
| 15 | `th` with a class and `A` | header cell, styled | "puts headers and cells of a table in order"; "styles every kind of element it writes" |
| 16 | `td` with a class and `1` | data cell, styled | same as 15 |
| 17 | pack text gives a styled `h1` | realistic text renders its heading | MarkdownContent "puts the rendered content on the page"; "styles every kind of element it writes" |
| 18 | pack text contains `Built-in` | text kept | "puts the rendered content on the page" (exact text) |
| 19 | plain text gives one styled paragraph | text without Markdown stays one paragraph | "gives one paragraph with the text intact for 'text with no Markdown in it'"; "styles every kind of element it writes" |
| 20 | no `<script` | script removed | safety: "removes a script written inside a sentence"; "removes a 'script' element together with its content" |
| 21 | no `alert(1)` | script content removed | same as 20 |
| 22 | no `onerror` | handler removed | "removes an image together with its error handler"; "removes ... from ... and keeps the element" |
| 23 | no `alert(1)` | handler code removed | "removes an image together with its error handler" |
| 24 | no `javascript:` | unsafe link address removed | "takes the address from 'a javascript: Markdown link' and keeps its label" and the other link variants |
| 25 | empty string does not throw | empty text is accepted | "gives nothing for empty text" |
| 26 | component shows an `h1` | rendered content reaches the page | "puts the rendered content on the page" |
| 27 | component text contains `Built-in` | text reaches the page | "puts the rendered content on the page" |
| 28 | blank text gives no `div` | nothing rendered for blank text | "renders nothing for 'blank text'", with 'empty text', 'null' and 'undefined' |
