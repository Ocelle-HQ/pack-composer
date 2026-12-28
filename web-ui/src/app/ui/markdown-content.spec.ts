import { TestBed } from '@angular/core/testing';

import { MarkdownContent, renderMarkdown } from './markdown-content';

const PACK_TEXT =
  '# Built-in pack\n\nThe **Built-in** pack aggregates the foundation packs.\n\n- one\n- two\n';

const SAFE = 'https://example.com/';

/** Parses the function's own output: the component would have Angular sanitise it again. */
function render(markdown: string): HTMLDivElement {
  const root = document.createElement('div');
  root.innerHTML = renderMarkdown(markdown);
  return root;
}

const all = (root: Element, selector: string) => Array.from(root.querySelectorAll(selector));
const texts = (root: Element, selector: string) =>
  all(root, selector).map((e) => e.textContent?.trim());
const outline = (root: Element) =>
  Array.from(root.children, (e) => [e.tagName, e.textContent?.trim()]);

describe('renderMarkdown structure and text', () => {
  it.each([1, 2, 3, 4, 5, 6])('keeps a level %i heading at its level', (depth) => {
    const root = render(`${'#'.repeat(depth)} Pack notes`);

    expect(outline(root)).toEqual([[`H${depth}`, 'Pack notes']]);
  });

  it.each([
    { kind: 'a paragraph', text: 'Just a paragraph of text.' },
    { kind: 'text with no Markdown in it', text: 'plain words, no markdown syntax: 1 + 1 = 2' },
  ])('gives one paragraph with the text intact for $kind', ({ text }) => {
    expect(outline(render(text))).toEqual([['P', text]]);
  });

  it.each([
    { kind: 'an unordered', markdown: '- one\n- two\n- three', list: 'UL' },
    { kind: 'an ordered', markdown: '1. one\n2. two\n3. three', list: 'OL' },
  ])('keeps the items of $kind list in order', ({ markdown, list }) => {
    const root = render(markdown);

    expect(Array.from(root.children, (e) => e.tagName)).toEqual([list]);
    expect(Array.from(root.children[0].children, (e) => [e.tagName, e.textContent])).toEqual([
      ['LI', 'one'],
      ['LI', 'two'],
      ['LI', 'three'],
    ]);
  });

  it.each([0, 3])('keeps the number an ordered list starts at: %i', (start) => {
    const root = render(`${start}. one\n${start + 1}. two`);

    expect(root.querySelector('ol')?.getAttribute('start')).toBe(`${start}`);
  });

  it('keeps a quote as a block quote', () => {
    const root = render('> a quote');

    expect(outline(root)).toEqual([['BLOCKQUOTE', 'a quote']]);
    expect(texts(root, 'blockquote > p')).toEqual(['a quote']);
  });

  it('keeps inline code as code inside its sentence', () => {
    const root = render('some `inline code` here');

    expect(outline(root)).toEqual([['P', 'some inline code here']]);
    expect(texts(root, 'p > code')).toEqual(['inline code']);
  });

  it('keeps a fenced block and its language, with the content exact', () => {
    const root = render('```js\nconst x = 1;\n\n  if (x) x++;\n```');

    expect(Array.from(root.children, (e) => e.tagName)).toEqual(['PRE']);
    const code = root.querySelector('pre > code');
    expect(code?.textContent).toBe('const x = 1;\n\n  if (x) x++;');
    expect(code?.classList).toContain('language-js');
  });

  it('puts headers and cells of a table in order', () => {
    const root = render('| A | B |\n| --- | --- |\n| 1 | 2 |\n| 3 | 4 |');

    const rows = all(root, 'table tr').map((row) =>
      Array.from(row.children, (cell) => `${cell.tagName} ${cell.textContent}`),
    );
    expect(rows).toEqual([
      ['TH A', 'TH B'],
      ['TD 1', 'TD 2'],
      ['TD 3', 'TD 4'],
    ]);
  });

  it('keeps the alignment of each table column', () => {
    const root = render('| A | B | C | D |\n| :-- | --: | :-: | --- |\n| 1 | 2 | 3 | 4 |');

    const aligned = (cell: string) => all(root, cell).map((e) => e.getAttribute('align'));
    expect(aligned('th')).toEqual(['left', 'right', 'center', null]);
    expect(aligned('td')).toEqual(['left', 'right', 'center', null]);
  });

  it('keeps emphasis, strong text and a safe link with its address, title and label', () => {
    const root = render(`An *emphasised* and **strong** [label](${SAFE} "more") here.`);

    expect(outline(root)).toEqual([['P', 'An emphasised and strong label here.']]);
    expect(texts(root, 'em')).toEqual(['emphasised']);
    expect(texts(root, 'strong')).toEqual(['strong']);
    expect(texts(root, `a[href="${SAFE}"][title="more"]`)).toEqual(['label']);
  });

  it.each([
    { place: 'a heading', markdown: '# **strong** words', holder: 'h1' },
    { place: 'a list item', markdown: '- **strong** words', holder: 'li' },
    { place: 'a header cell', markdown: '| **strong** words |\n| --- |\n| 1 |', holder: 'th' },
    { place: 'a data cell', markdown: '| A |\n| --- |\n| **strong** words |', holder: 'td' },
  ])('renders inline Markdown in $place', ({ markdown, holder }) => {
    const root = render(markdown);

    expect(texts(root, holder)).toEqual(['strong words']);
    expect(texts(root, `${holder} strong`)).toEqual(['strong']);
  });

  it('keeps line breaks, rules and deleted text', () => {
    const root = render('one  \ntwo\n\n---\n\n~~gone~~');

    expect(all(root, 'p > br')).toHaveLength(1);
    expect(outline(root).map(([tag]) => tag)).toEqual(['P', 'HR', 'P']);
    expect(texts(root, 'p > del')).toEqual(['gone']);
  });

  it('gives nothing for empty text', () => {
    expect(renderMarkdown('')).toBe('');
  });
});

describe('renderMarkdown styling', () => {
  const EVERYTHING = [
    '# 1\n## 2\n### 3\n#### 4\n##### 5\n###### 6',
    'text with `code`',
    '> quote',
    '- item',
    'between the lists',
    '1. item',
    '```\nfenced\n```',
    '| A |\n| --- |\n| 1 |',
  ].join('\n\n');

  it('styles every kind of element it writes', () => {
    const root = render(EVERYTHING);
    const kinds = [
      ...['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'blockquote', 'ul', 'ol'],
      ...[':not(pre) > code', 'pre', 'pre > code', 'table', 'th', 'td'],
    ];

    const unstyled = kinds.filter((kind) => {
      const found = all(root, kind);
      return !found.length || found.some((e) => !e.getAttribute('class')?.trim());
    });

    expect(unstyled).toEqual([]);
  });

  it('shows the numbers of an ordered list, and none for an unordered one', () => {
    const root = render(EVERYTHING);

    // The one styling class checked by name: the page's base styles remove list markers, so without it the
    // numbers, which are content, are lost.
    expect(root.querySelector('ol')?.classList).toContain('list-decimal');
    expect(root.querySelector('ul')?.classList).not.toContain('list-decimal');
  });
});

describe('renderMarkdown safety', () => {
  const between = (unsafe: string) => render(`text before\n\n${unsafe}\n\ntext after`);

  it.each([
    { tag: 'script', content: 'alert(1)' },
    { tag: 'style', content: 'p { color: red; }' },
  ])('removes a $tag element together with its content', ({ tag, content }) => {
    const root = between(`<${tag}>${content}</${tag}>`);

    expect(root.querySelector(tag)).toBeNull();
    expect(root.textContent).not.toContain(content);
    expect(texts(root, 'p')).toEqual(['text before', 'text after']);
  });

  it('removes a script written inside a sentence', () => {
    const root = render('Some text <script>alert(1)</script> more text');

    expect(root.querySelector('script')).toBeNull();
    expect(root.textContent).not.toContain('alert(1)');
    expect(root.textContent?.trim()).toBe('Some text  more text');
  });

  it.each([
    { tag: 'iframe', unsafe: `<iframe src="${SAFE}"></iframe>` },
    { tag: 'form', unsafe: `<form action="${SAFE}">field</form>` },
    { tag: 'input', unsafe: '<input value="typed">' },
    { tag: 'button', unsafe: '<button></button>' },
    { tag: 'textarea', unsafe: '<textarea></textarea>' },
    { tag: 'video', unsafe: `<video src="${SAFE}"></video>` },
    { tag: 'object', unsafe: `<object data="${SAFE}"></object>` },
    { tag: 'base', unsafe: `<base href="${SAFE}">` },
    { tag: 'link', unsafe: `<link rel="stylesheet" href="${SAFE}">` },
    { tag: 'meta', unsafe: '<meta http-equiv="refresh" content="0">' },
    { tag: 'svg', unsafe: '<svg><circle r="1"></circle></svg>' },
  ])('removes the $tag element', ({ tag, unsafe }) => {
    const root = between(unsafe);

    expect(root.querySelector(tag)).toBeNull();
    // What is left of an inline element can be an empty paragraph.
    expect(texts(root, 'p').filter(Boolean)).toEqual(['text before', 'text after']);
  });

  it.each([
    { element: 'p', attribute: 'onclick', value: 'alert(1)' },
    { element: 'p', attribute: 'style', value: 'color: red' },
    { element: 'a', attribute: 'onmouseover', value: 'alert(1)' },
    { element: 'a', attribute: 'style', value: 'color: red' },
    { element: 'p', attribute: 'id', value: 'taken' },
    { element: 'a', attribute: 'target', value: '_top' },
  ])(
    'removes $attribute from <$element> and keeps the element',
    ({ element, attribute, value }) => {
      const root = between(`<${element} ${attribute}="${value}">kept words</${element}>`);

      expect(root.querySelector(`[${attribute}]`)).toBeNull();
      expect(texts(root, element)).toContain('kept words');
      expect(root.textContent).toContain('text before');
      expect(root.textContent).toContain('text after');
    },
  );

  it('removes an image together with its error handler', () => {
    const root = between('<img src="x" onerror="alert(1)">');

    expect(root.querySelector('img, [onerror]')).toBeNull();
    expect(root.innerHTML).not.toContain('alert(1)');
    expect(texts(root, 'p')).toEqual(['text before', 'text after']);
  });

  it.each([
    { kind: 'a javascript: Markdown link', link: '[label](javascript:alert(1))' },
    { kind: 'a mixed-case Markdown link', link: '[label](JaVaScRiPt:alert(1))' },
    { kind: 'an entity-written Markdown link', link: '[label](&#106;avascript&#58;alert(1))' },
    { kind: 'a javascript: HTML link', link: '<a href="javascript:alert(1)">label</a>' },
    { kind: 'a mixed-case HTML link', link: '<a href="JaVaScRiPt:alert(1)">label</a>' },
    {
      kind: 'an entity-written HTML link',
      link: '<a href="&#x6A;avascript&#x3A;alert(1)">label</a>',
    },
    { kind: 'a data: Markdown link', link: '[label](data:text/html,hello)' },
    { kind: 'a data: HTML link', link: '<a href="data:text/html,hello">label</a>' },
    { kind: 'a vbscript: Markdown link', link: '[label](vbscript:run)' },
    { kind: 'a vbscript: HTML link', link: '<a href="vbscript:run">label</a>' },
  ])('takes the address from $kind and keeps its label', ({ link }) => {
    const root = render(`See [safe](${SAFE}) and ${link} here.`);

    expect(all(root, '[href]').map((e) => e.getAttribute('href'))).toEqual([SAFE]);
    expect(outline(root)).toEqual([['P', 'See safe and label here.']]);
  });

  it.each([
    { place: 'inline code', markdown: '`&lt;<em>raw</em>`', shown: '&lt;<em>raw</em>' },
    {
      place: 'a fenced block',
      markdown: '```\n&lt;<em>raw</em>\n```',
      shown: '&lt;<em>raw</em>',
    },
    { place: 'a fence language', markdown: '```"><em>raw</em>\nbody\n```', shown: 'body' },
  ])('creates no element from markup in $place', ({ markdown, shown }) => {
    const root = between(markdown);

    expect(root.querySelector('em')).toBeNull();
    expect(texts(root, 'code')).toEqual([shown]);
    expect(root.firstElementChild?.textContent).toBe('text before');
    expect(root.lastElementChild?.textContent).toBe('text after');
  });

  it('adds no attribute from a fence language', () => {
    const code = render('```js"title="added\nbody\n```').querySelector('code');

    expect(code?.getAttributeNames()).toEqual(['class']);
    expect(code?.textContent).toBe('body');
  });
});

describe('MarkdownContent', () => {
  async function setup(markdown: string) {
    const fixture = TestBed.createComponent(MarkdownContent);
    const show = async (value: string | null | undefined) => {
      fixture.componentRef.setInput('markdown', value);
      await fixture.whenStable();
    };
    await show(markdown);
    return { el: fixture.nativeElement as HTMLElement, show };
  }

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('puts the rendered content on the page', async () => {
    const { el } = await setup(PACK_TEXT);

    expect(texts(el, 'h1')).toEqual(['Built-in pack']);
    expect(texts(el, 'p')).toEqual(['The Built-in pack aggregates the foundation packs.']);
    expect(texts(el, 'strong')).toEqual(['Built-in']);
    expect(texts(el, 'li')).toEqual(['one', 'two']);
  });

  it.each([
    { kind: 'empty text', value: '' },
    { kind: 'blank text', value: '  \n\t ' },
    { kind: 'null', value: null },
    { kind: 'undefined', value: undefined },
  ])('renders nothing for $kind', async ({ value }) => {
    const { el, show } = await setup(PACK_TEXT);
    expect(el.querySelector('h1')).not.toBeNull();

    await show(value);

    expect(el.children).toHaveLength(0);
    expect(el.textContent?.trim()).toBe('');
  });
});
