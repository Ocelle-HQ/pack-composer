import { TestBed } from '@angular/core/testing';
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
import { Marked } from 'marked';
import { vi } from 'vitest';

import { MarkdownContent, renderMarkdown } from './markdown-content';

/** Parses the function's own output: the component would have Angular sanitise it again. */
function render(markdown: string): HTMLDivElement {
  const root = document.createElement('div');
  root.innerHTML = renderMarkdown(markdown);
  return root;
}

const classed = (root: Element) =>
  Array.from(root.querySelectorAll('[class]'), (e) => [e.localName, e.getAttribute('class')]);

describe('renderMarkdown and classes from pack text', () => {
  const LINK = '<a class="fixed inset-0 z-50" href="https://example.com/">words</a>';
  const PLAIN_LINK = '<a href="https://example.com/">words</a>';

  it.each([
    { place: 'a sentence', markdown: (link: string) => `See ${link} here.` },
    { place: 'a block of its own', markdown: (link: string) => `<p>\n${link}\n</p>` },
    { place: 'a heading', markdown: (link: string) => `# See ${link}` },
    { place: 'a list item', markdown: (link: string) => `- See ${link}` },
    { place: 'a quote', markdown: (link: string) => `> See ${link}` },
    { place: 'a table cell', markdown: (link: string) => `| A |\n| --- |\n| ${link} |` },
    { place: 'emphasis', markdown: (link: string) => `**See ${link}**` },
  ])('drops the class of a link in $place and changes nothing else', ({ markdown }) => {
    const html = renderMarkdown(markdown(LINK));

    expect(html).toBe(renderMarkdown(markdown(PLAIN_LINK)));
    expect(html).toContain(PLAIN_LINK);
  });

  it.each([
    { kind: 'a block element', html: '<p class="fixed inset-0">words</p>' },
    { kind: 'mixed-case names', html: '<P ClAsS="fixed">words</P>' },
    { kind: 'a value without quotes', html: '<p class=fixed>words</p>' },
    { kind: 'a value written with entities', html: '<p class="&#102;ixed">words</p>' },
    { kind: 'a second class attribute', html: '<p class=one CLASS="fixed">words</p>' },
    { kind: 'a code block', html: '<pre><code class="language-evil">words</code></pre>' },
    {
      kind: 'nested elements',
      html: '<table class="fixed"><tr class="a"><td class="b">words</table>',
    },
  ])('drops the class from $kind', ({ html }) => {
    const root = render(html);

    expect(classed(root)).toEqual([]);
    expect(root.textContent?.trim()).toBe('words');
  });

  it('drops a class that repeats what the renderer writes itself', () => {
    const own = render('#### words').querySelector('h4')?.getAttribute('class');
    expect(own).toBeTruthy();

    const root = render(`<h4 class="${own}">words</h4>`);

    expect(root.querySelector('h4')?.textContent).toBe('words');
    expect(classed(root)).toEqual([]);
  });

  it.each([
    { kind: 'closed further down', markdown: "<p class='\n\nwords\n\n<p x='>rest" },
    { kind: 'without a value', markdown: '<p class=\n\n# rest' },
  ])('brings no class in through an unclosed tag, $kind', ({ markdown }) => {
    const root = render(markdown);

    const foreign = classed(root).filter(([, value]) => value !== hlmH1 && value !== hlmP);
    expect(foreign).toEqual([]);
    expect(root.textContent?.trim()).toBe('rest');
  });

  it.each([
    { kind: 'a quotation mark', fence: 'js"class="fixed inset-0' },
    { kind: 'a form feed', fence: 'js\ffixed' },
    { kind: 'a space', fence: 'js fixed' },
    { kind: 'a space written as an entity', fence: 'js&#32;fixed' },
  ])('takes one language name from a fence with $kind', ({ fence }) => {
    const code = render(`\`\`\`${fence}\nwords\n\`\`\``).querySelector('pre > code');

    expect(code?.textContent).toBe('words');
    expect(code?.classList).toHaveLength(2);
    expect(code?.classList[0]).toBe('font-mono');
    expect(code?.classList[1]).toMatch(/^language-js/);
  });
});

describe('renderMarkdown and text that cannot be shown', () => {
  it.each(['<frameset>', '<frameset></frameset>\n\n# words'])('gives nothing for %o', (text) => {
    expect(renderMarkdown(text)).toBe('');
  });

  it('shows text the parser cannot read as it is, in the style of a paragraph', () => {
    // Nested deeper than the parser can follow.
    const text = `${'>'.repeat(10_000)}<b class="fixed">words</b>`;
    expect(() => new Marked().parse(text)).toThrow();

    const root = render(text);

    expect(root.textContent).toBe(text);
    expect(classed(root)).toEqual([['p', hlmP]]);
  });
});

describe('renderMarkdown and its own classes', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  const PRE =
    'border-border bg-muted/40 overflow-auto rounded-lg border p-3 text-xs leading-relaxed';

  it.each([
    { markdown: '# a', element: 'h1', classes: hlmH1 },
    { markdown: '## a', element: 'h2', classes: hlmH2 },
    { markdown: '### a', element: 'h3', classes: hlmH3 },
    { markdown: '#### a', element: 'h4', classes: hlmH4 },
    { markdown: '###### a', element: 'h6', classes: hlmH4 },
    { markdown: 'a', element: 'p', classes: hlmP },
    { markdown: '> a', element: 'blockquote', classes: hlmBlockquote },
    { markdown: '- a', element: 'ul', classes: hlmUl },
    { markdown: '1. a', element: 'ol', classes: hlmUl.replace('list-disc', 'list-decimal') },
    { markdown: '`a`', element: 'code', classes: hlmCode },
    { markdown: '```\na\n```', element: 'pre', classes: PRE },
    { markdown: '```js\na\n```', element: 'pre > code', classes: 'font-mono language-js' },
    {
      markdown: '| a |\n| --- |\n| b |',
      element: 'table',
      classes: 'my-6 w-full overflow-y-auto border-collapse text-sm',
    },
    {
      markdown: '| a |\n| --- |\n| b |',
      element: 'th',
      classes: 'border-border bg-muted/40 border px-4 py-2 text-left font-semibold',
    },
    {
      markdown: '| a |\n| --- |\n| b |',
      element: 'td',
      classes: 'border-border border px-4 py-2 align-top',
    },
  ])('styles $element as before, also beside a class from pack text', ({ markdown, ...own }) => {
    const root = render(`${markdown}\n\n<p class="fixed">words</p>`);

    expect(root.querySelector(own.element)?.getAttribute('class')).toBe(own.classes);
    expect(root.lastElementChild?.textContent).toBe('words');
    expect(root.lastElementChild?.hasAttribute('class')).toBe(false);
  });

  it('shows nothing of how it tells its own classes apart', () => {
    // The unclosed title swallows the paragraph the renderer writes next.
    const root = render("<p title='\n\nwords\n\n<p x='>rest");

    const title = root.querySelector('[title]')?.getAttribute('title');
    expect(title).toContain(`<p class="${hlmP}">words</p>`);
  });

  it('tells them apart anew for every text', () => {
    const random = vi.spyOn(crypto, 'getRandomValues');

    render('one');
    render('two');

    const [first, second] = random.mock.results.map(({ value }) => String(value));
    expect(first).toBeTruthy();
    expect(second).toBeTruthy();
    expect(second).not.toBe(first);
  });
});

describe('MarkdownContent', () => {
  it('puts no class from pack text on the page', async () => {
    const fixture = TestBed.createComponent(MarkdownContent);
    fixture.componentRef.setInput('markdown', 'See <a class="fixed inset-0 z-50">words</a>');
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('a')?.textContent).toBe('words');
    expect(el.querySelector('a')?.hasAttribute('class')).toBe(false);
    expect(el.querySelector('p')?.getAttribute('class')).toBe(hlmP);
  });
});
