import { TestBed } from '@angular/core/testing';

import { CharterHttpAdapter, FETCH } from './charter-http.adapter';

describe('How many rows Charter is asked for', () => {
  afterEach(() => TestBed.resetTestingModule());

  function setup() {
    const urls: string[] = [];
    const answer = async (url: string) => {
      urls.push(url);
      return new Response(JSON.stringify({ items: [] }));
    };
    TestBed.configureTestingModule({ providers: [CharterHttpAdapter, { provide: FETCH, useValue: answer }] });
    return { adapter: TestBed.inject(CharterHttpAdapter), urls };
  }

  it('is said when the page names it', async () => {
    const { adapter, urls } = setup();
    await adapter.effectiveArtifacts('a', { state: 'active', pageCursor: 'c1', pageSize: 100 });
    expect(urls).toEqual(['/api/charter/activations/a/artifacts?state=active&pageCursor=c1&pageSize=100']);
  });

  it('is left to Charter otherwise', async () => {
    const { adapter, urls } = setup();
    await adapter.effectiveArtifacts('a', { pageSize: undefined });
    expect(urls).toEqual(['/api/charter/activations/a/artifacts']);
  });
});
