import { TestBed } from '@angular/core/testing';

import { MarkdownContent, renderMarkdown } from './markdown-content';

/** Parses the function's own output: the component would have Angular sanitise it again. */
function render(markdown: string): HTMLDivElement {
  const root = document.createElement('div');
  root.innerHTML = renderMarkdown(markdown);
  return root;
}

const words = (element: Element | null | undefined) =>
  element?.textContent?.replace(/\s+/g, ' ').trim();
const items = (root: Element) => Array.from(root.querySelectorAll('li'), words);

const LAYERS = '![A diagram of the layers](layers.png)';

async function show(markdown: string): Promise<HTMLElement> {
  const fixture = TestBed.createComponent(MarkdownContent);
  fixture.componentRef.setInput('markdown', markdown);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('renderMarkdown and task lists', () => {
  it.each([
    { kind: 'a list', markdown: '- [x] ship it\n- [X] test it\n- [ ] write it down' },
    { kind: 'a numbered list', markdown: '1. [x] ship it\n2. [X] test it\n3. [ ] write it down' },
    { kind: 'a spaced list', markdown: '- [x] ship it\n\n- [X] test it\n\n- [ ] write it down' },
  ])('says of each task in $kind whether it is done', ({ markdown }) => {
    expect(items(render(markdown))).toEqual([
      'Done: ship it',
      'Done: test it',
      'Not done: write it down',
    ]);
  });

  it('says it for nested tasks too', () => {
    const root = render('- [ ] release\n  - [x] build\n  - [ ] publish');

    expect(items(root)).toEqual([
      'Not done: release Done: build Not done: publish',
      'Done: build',
      'Not done: publish',
    ]);
  });

  it('says it once for a task with several paragraphs', () => {
    expect(items(render('- [x] ship it\n\n  and tell people'))).toEqual([
      'Done: ship it and tell people',
    ]);
  });

  it('adds nothing to an item that is no task', () => {
    expect(items(render('- [x] ship it\n- plain\n- [x]'))).toEqual([
      'Done: ship it',
      'plain',
      '[x]',
    ]);
  });

  it('holds HTML in a task to the rules for all pack text', () => {
    const root = render(
      '- [x] <b class="fixed" onclick="alert(1)">ship</b> <script>alert(1)</script>it',
    );

    expect(items(root)).toEqual(['Done: ship it']);
    expect(root.querySelector('li [class], [onclick], script')).toBeNull();
  });
});

describe('renderMarkdown and images', () => {
  it.each([
    { place: 'a paragraph', markdown: `Before ${LAYERS} after`, holder: 'p' },
    { place: 'a link', markdown: `Before [${LAYERS}](https://example.com/) after`, holder: 'p' },
    {
      place: 'a reference',
      markdown: 'Before ![A diagram of the layers][l] after\n\n[l]: layers.png',
      holder: 'p',
    },
  ])('shows the description of an image in $place, and no image', ({ markdown, holder }) => {
    const root = render(markdown);

    expect(words(root.querySelector(holder))).toBe('Before A diagram of the layers after');
    expect(root.querySelector('img, [src], [srcset]')).toBeNull();
  });

  it('gives a linked image its description as the text of the link', () => {
    const link = render(`[${LAYERS}](https://example.com/)`).querySelector('a');

    expect(link?.getAttribute('href')).toBe('https://example.com/');
    expect(words(link)).toBe('A diagram of the layers');
  });

  it('shows markup in a description as text', () => {
    const markup =
      'a <b class="fixed">b</b> "c" <script>alert(1)</script> <img src=x onerror=alert(1)>';

    const root = render(`![${markup}](x.png)`);

    expect(words(root)).toBe(markup);
    expect(root.querySelectorAll('p *')).toHaveLength(0);
  });

  it.each([
    { kind: 'an entity', description: 'salt &amp; pepper &lt;b&gt;', shown: 'salt & pepper <b>' },
    { kind: 'a bare ampersand', description: 'salt & pepper', shown: 'salt & pepper' },
    { kind: 'emphasis and code', description: '*very* **salty** `sea`', shown: 'very salty sea' },
  ])('reads $kind in a description as it is meant', ({ description, shown }) => {
    const root = render(`![${description}](x.png)`);

    expect(words(root)).toBe(shown);
    expect(root.querySelectorAll('p *')).toHaveLength(0);
  });

  it('shows nothing for an image without a description', () => {
    expect(words(render('Before ![](x.png)after'))).toBe('Before after');
  });
});

describe('renderMarkdown and missing text', () => {
  it.each([undefined, null, ''])('gives nothing for %o', (missing) => {
    expect(renderMarkdown(missing as string)).toBe('');
  });
});

describe('MarkdownContent', () => {
  it('shows task state and image descriptions on the page', async () => {
    const el = await show(`- [x] ship it\n- [ ] write it down\n\n${LAYERS}`);

    expect(items(el)).toEqual(['Done: ship it', 'Not done: write it down']);
    expect(words(el.querySelector('p'))).toBe('A diagram of the layers');
    expect(el.querySelector('img, input')).toBeNull();
  });
});
