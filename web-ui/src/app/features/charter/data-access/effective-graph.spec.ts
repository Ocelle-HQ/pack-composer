import { TestBed } from '@angular/core/testing';

import { CharterHttpAdapter, FETCH } from './charter-http.adapter';

function adapterAnswering(answer: () => Promise<Response>) {
  const urls: string[] = [];
  TestBed.configureTestingModule({
    providers: [
      CharterHttpAdapter,
      {
        provide: FETCH,
        useValue: (url: string) => {
          urls.push(url);
          return answer();
        },
      },
    ],
  });
  return { adapter: TestBed.inject(CharterHttpAdapter), urls };
}

const answering =
  (body: unknown, status = 200) =>
  async () =>
    new Response(JSON.stringify(body), { status });

describe('CharterHttpAdapter, the graph of an activation', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('reads the graph and keeps it as Charter answered it', async () => {
    const graph = {
      activationId: 'a',
      nodes: [{ urn: 'x:y', kind: 'x' }],
      edges: [],
      layerOverrides: [],
    };
    const { adapter, urls } = adapterAnswering(answering(graph));
    expect(await adapter.effectiveGraph('a')).toMatchObject({ kind: 'ok', data: graph });
    expect(urls).toEqual(['/api/charter/activations/a/graph']);
  });

  it('encodes an id with a space and a slash', async () => {
    const { adapter, urls } = adapterAnswering(answering({}));
    await adapter.effectiveGraph('a b/c');
    expect(urls).toEqual(['/api/charter/activations/a%20b%2Fc/graph']);
  });

  it("carries Charter's refusal unchanged", async () => {
    const problem = {
      title: 'Activation not found',
      status: 404,
      code: 'activation_not_found',
      detail: 'No activation a.',
    };
    const { adapter } = adapterAnswering(answering(problem, 404));
    expect(await adapter.effectiveGraph('a')).toEqual({ kind: 'refused', status: 404, problem });
  });

  it('reports a host that does not answer as unavailable', async () => {
    const { adapter } = adapterAnswering(() => Promise.reject(new TypeError('Failed to fetch')));
    expect(await adapter.effectiveGraph('a')).toMatchObject({
      kind: 'unavailable',
      source: 'network',
    });
  });
});

describe('CharterHttpAdapter, the effective list with bodies', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('asks for bodies and a page size when the query names them', async () => {
    const { adapter, urls } = adapterAnswering(answering({ items: [] }));
    await adapter.effectiveArtifacts('a', {
      kind: 'directive',
      state: 'active',
      include: 'body',
      pageSize: 50,
      pageCursor: 'c1',
    });
    const [path, query] = urls[0].split('?');
    expect(path).toBe('/api/charter/activations/a/artifacts');
    expect(Object.fromEntries(new URLSearchParams(query))).toEqual({
      kind: 'directive',
      state: 'active',
      include: 'body',
      pageSize: '50',
      pageCursor: 'c1',
    });
  });

  it('asks as before when it does not', async () => {
    const { adapter, urls } = adapterAnswering(answering({ items: [] }));
    await adapter.effectiveArtifacts('a');
    await adapter.effectiveArtifacts('a', { kind: 'tactic', state: 'active', pageCursor: 'c1' });
    expect(urls).toEqual([
      '/api/charter/activations/a/artifacts',
      '/api/charter/activations/a/artifacts?kind=tactic&state=active&pageCursor=c1',
    ]);
  });
});
