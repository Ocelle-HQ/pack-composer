# Tracer: approach

One entry per finding: `YYYY-MM-DD · actor · <text>`.

---

2026-12-28 · claude · Grounded with two reviewers: both issues reproduce on current main and no open branch supersedes them. Angular's own sanitiser keeps class, and the stylesheet holds .fixed, .inset-0 and .z-50, so #25 is real on the page. Only app-structured-value shows pack Markdown.

2026-12-28 · claude · Landing pass on upstream main 8d72e3f: a fresh reviewer had no blocking finding. Folded: a test for text the parser cannot read, a comment that promised too much ('never throws'), a needless cast, and a spy that a failing test could leave behind. From a clean npm ci: 139 web UI and 20 host tests, build without warnings; each product commit is green by itself.

2026-12-28 · claude · Merged with the branches of pull requests 21 (revised), 22 and 23: no conflict in code, tests or documentation; 332 web UI and 20 host tests and all 28 axe checks pass. The setup files conflict with 22 and 23, which still carry the earlier wording of the charter; taking this branch's version settles it. On a page with tasks, images and the link from #25 axe finds nothing in light and dark, and no image is requested.
