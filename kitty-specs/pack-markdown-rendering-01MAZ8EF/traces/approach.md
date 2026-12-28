# Tracer: approach

One entry per finding: `YYYY-MM-DD · actor · <text>`.

---

2026-12-28 · claude · Grounded with two reviewers: both issues reproduce on current main and no open branch supersedes them. Angular's own sanitiser keeps class, and the stylesheet holds .fixed, .inset-0 and .z-50, so #25 is real on the page. Only app-structured-value shows pack Markdown.

2026-12-28 · claude · Landing pass on upstream main 8d72e3f: a fresh reviewer had no blocking finding. Folded: a test for text the parser cannot read, a comment that promised too much ('never throws'), a needless cast, and a spy that a failing test could leave behind. From a clean npm ci: 139 web UI and 20 host tests, build without warnings; each product commit is green by itself.
