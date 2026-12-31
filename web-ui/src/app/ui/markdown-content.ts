import { Component, computed, input } from '@angular/core';
import DOMPurify from 'dompurify';
import { Marked } from 'marked';
import type { RendererObject, Tokens } from 'marked';
import {
  hlmBlockquote,
  hlmCode,
  hlmH1,
  hlmH2,
  hlmH3,
  hlmH4,
  hlmP,
  hlmUl,
} from '@spartan-ng/helm/typography';

/**
 * Renders Markdown text as sanitised, styled HTML. Parses with `marked`, using
 * a renderer that writes the `@spartan-ng/helm/typography` class strings into
 * the HTML (an `[innerHTML]` binding bypasses Angular's directive matching),
 * then sanitises with `dompurify` before binding. Domain-free: it knows text,
 * not artefacts.
 */

/** Spartan's typography lib exports no ordered-list primitive; derive one from `hlmUl`. */
const hlmOl = hlmUl.replace('list-disc', 'list-decimal');

/** Spartan only exports heading classes up to h4; depth > 4 falls back to hlmH4. */
const HEADING_CLASSES: Record<number, string> = {
  1: hlmH1,
  2: hlmH2,
  3: hlmH3,
  4: hlmH4,
};

/** No spartan table-typography primitive exists; hand-written minimal utility classes. */
const TABLE_CLASSES = {
  table: 'my-6 w-full overflow-y-auto border-collapse text-sm',
  th: 'border-border bg-muted/40 border px-4 py-2 text-left font-semibold',
  td: 'border-border border px-4 py-2 align-top',
};

/** Block-level fenced code — reuses the `<pre>` treatment from AgentRawTab/PackRawTab. */
const CODE_BLOCK_CLASS =
  'border-border bg-muted/40 overflow-auto rounded-lg border p-3 text-xs leading-relaxed';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** The renderer for one text; `mark` goes in front of every class it writes. */
const rendererWith = (mark: string): RendererObject => ({
  heading({ tokens, depth }: Tokens.Heading): string {
    const tag = Math.min(depth, 6);
    const cls = HEADING_CLASSES[depth] ?? hlmH4;
    return `<h${tag} class="${mark}${cls}">${this.parser.parseInline(tokens)}</h${tag}>\n`;
  },
  paragraph({ tokens }: Tokens.Paragraph): string {
    return `<p class="${mark}${hlmP}">${this.parser.parseInline(tokens)}</p>\n`;
  },
  blockquote({ tokens }: Tokens.Blockquote): string {
    return `<blockquote class="${mark}${hlmBlockquote}">\n${this.parser.parse(tokens)}</blockquote>\n`;
  },
  list(token: Tokens.List): string {
    const tag = token.ordered ? 'ol' : 'ul';
    const cls = token.ordered ? hlmOl : hlmUl;
    const startAttr =
      token.ordered && token.start !== 1 && token.start !== '' ? ` start="${token.start}"` : '';
    const body = token.items.map((item) => this.listitem(item)).join('');
    return `<${tag} class="${mark}${cls}"${startAttr}>\n${body}</${tag}>\n`;
  },
  code({ text, lang, escaped }: Tokens.Code): string {
    const language = (lang || '').match(/\S*/)?.[0];
    const body = escaped ? text : escapeHtml(text);
    const langClass = language ? ` language-${escapeHtml(language)}` : '';
    return `<pre class="${mark}${CODE_BLOCK_CLASS}"><code class="${mark}font-mono${langClass}">${body}</code></pre>\n`;
  },
  codespan({ text }: Tokens.Codespan): string {
    return `<code class="${mark}${hlmCode}">${escapeHtml(text)}</code>`;
  },
  // The sanitiser drops check boxes and images, so both are written as text.
  checkbox({ checked }: Tokens.Checkbox): string {
    return checked ? 'Done: ' : 'Not done: ';
  },
  image({ text, tokens }: Tokens.Image): string {
    const alt = tokens ? this.parser.parseInline(tokens, this.parser.textRenderer) : text;
    // `alt` is not escaped yet; the renderer's own `text` does that.
    return this.text({ type: 'text', raw: alt, text: alt });
  },
  table(token: Tokens.Table): string {
    const headerCells = token.header.map((cell) => this.tablecell(cell)).join('');
    const bodyRows = token.rows
      .map((row) => this.tablerow({ text: row.map((cell) => this.tablecell(cell)).join('') }))
      .join('');
    return (
      `<table class="${mark}${TABLE_CLASSES.table}">\n<thead>\n` +
      this.tablerow({ text: headerCells }) +
      `</thead>\n<tbody>\n${bodyRows}</tbody>\n</table>\n`
    );
  },
  tablerow({ text }: { text: string }): string {
    return `<tr>\n${text}</tr>\n`;
  },
  tablecell(token: Tokens.TableCell): string {
    const tag = token.header ? 'th' : 'td';
    const cls = token.header ? TABLE_CLASSES.th : TABLE_CLASSES.td;
    const alignAttr = token.align ? ` align="${token.align}"` : '';
    return `<${tag} class="${mark}${cls}"${alignAttr}>${this.parser.parseInline(token.tokens)}</${tag}>\n`;
  },
});

const SANITIZE_CONFIG = {
  ALLOWED_TAGS: [
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'p',
    'blockquote',
    'ul',
    'ol',
    'li',
    'code',
    'pre',
    'a',
    'table',
    'thead',
    'tbody',
    'tr',
    'th',
    'td',
    'strong',
    'em',
    'br',
    'hr',
    'del',
  ],
  ALLOWED_ATTR: ['class', 'href', 'title', 'start', 'align'],
  RETURN_DOM: true as const,
};

/**
 * Parses and sanitises Markdown text. Missing text gives '', and text that
 * cannot be parsed is shown as it is.
 *
 * Pack text is untrusted and may hold raw HTML, so a `class` counts as the
 * renderer's own only when it starts with a random mark made for this call.
 * Every other `class` is removed, and so are the marks.
 */
export function renderMarkdown(raw: string | null | undefined): string {
  if (!raw) return '';
  const mark = `${crypto.getRandomValues(new Uint32Array(4)).join('-')} `;
  let html: string;
  try {
    // A fresh `Marked` instance, so the renderer never leaks into the global one.
    html = new Marked().use({ renderer: rendererWith(mark) }).parse(raw, { async: false });
  } catch {
    html = `<p class="${mark}${hlmP}">${escapeHtml(raw)}</p>`;
  }
  // The body element, or null when the text starts with a `<frameset>`.
  const body = DOMPurify.sanitize(html, SANITIZE_CONFIG) as HTMLElement | null;
  for (const element of body?.querySelectorAll('[class]') ?? []) {
    if (!element.getAttribute('class')?.startsWith(mark)) element.removeAttribute('class');
  }
  // An unclosed attribute in the text can hold the renderer's own HTML, marks included.
  return body?.innerHTML.replaceAll(mark, '') ?? '';
}

/** Markdown text in, sanitised HTML out; renders nothing for empty text. */
@Component({
  selector: 'app-markdown-content',
  host: { class: 'block' },
  template: `
    @if (html(); as html) {
      <div [innerHTML]="html" class="max-w-none"></div>
    }
  `,
})
export class MarkdownContent {
  readonly markdown = input<string | null | undefined>(null);
  protected readonly html = computed(() => {
    const raw = this.markdown();
    return typeof raw === 'string' && raw.trim() ? renderMarkdown(raw) : null;
  });
}
