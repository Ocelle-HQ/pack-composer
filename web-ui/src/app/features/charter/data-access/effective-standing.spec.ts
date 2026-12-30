import { TestBed } from '@angular/core/testing';

import { CharterHttpAdapter, FETCH } from './charter-http.adapter';

const ITEMS = '/api/charter/activations/a-1/artifacts';

/** The members every read of an item carries, as the contract's examples give them. */
const STATE = { activationId: 'a-1', revision: 'sha256:3f1b', governanceFingerprint: 'sha256:9e8d' };
const DIRECTIVE = {
  ...STATE, kind: 'directive', artifactId: 'DIRECTIVE_010', packId: 'main',
  state: 'active', required: false, policy: 'open', reason: 'selected', enforcement: 'required',
};
/** An asset has no state: Charter answers which copy is in force, and its descriptor. */
const ASSET = { ...STATE, kind: 'asset', artifactId: 'carrier-lint', packId: 'project', policy: 'open', asset: { id: 'carrier-lint', mime: 'text/x-python' } };

/** What a Charter says at an address it does not have, in every release: no code. */
const NOT_SERVED = { title: 'Not Found', status: 404 };
const kindNotFound = (kind: string) => ({ title: 'Kind not found', status: 404, code: 'kind_not_found', detail: `The service serves no artifact kind ${kind}.` });
const itemNotFound = (kind: string, id: string) => ({ title: 'Artifact not found', status: 404, code: 'artifact_not_found', detail: `The offering of activation a-1 has no ${kind} ${id}.` });
const NO_ACTIVATION = { title: 'Activation not found', status: 404, code: 'activation_not_found', detail: 'No activation a-1.' };
const NO_SCOPE = { title: 'Forbidden', status: 403, code: 'scope_missing', detail: 'The token does not hold the scope this operation requires: activation:read.' };

/** An adapter over a Charter that answers by address. An address the test does not name is a mistake of the test's. */
function charterAnswering(answers: Record<string, { status: number; [member: string]: unknown } | Record<string, unknown> | Error>) {
  const asked: string[] = [];
  TestBed.configureTestingModule({
    providers: [
      CharterHttpAdapter,
      {
        provide: FETCH,
        useValue: (path: string) => {
          asked.push(path);
          const body = answers[path];
          if (body === undefined) return Promise.reject(new Error(`The test names no answer for ${path}`));
          if (body instanceof Error) return Promise.reject(body);
          const status = typeof body['status'] === 'number' ? body['status'] : 200;
          return Promise.resolve(new Response(JSON.stringify(body), { status, headers: status === 200 ? { etag: '"sha256:1"' } : {} }));
        },
      },
    ],
  });
  return { adapter: TestBed.inject(CharterHttpAdapter), asked };
}

describe('How an item stands under an activation', () => {
  it('is read where Charter answers it for every kind with a state, in one request', async () => {
    const { adapter, asked } = charterAnswering({
      [`${ITEMS}/directive/DIRECTIVE_010/meta`]: DIRECTIVE,
      [`${ITEMS}/directive/DIRECTIVE_010`]: NOT_SERVED,
    });
    const answer = await adapter.effectiveArtifact('a-1', 'directive', 'DIRECTIVE_010');
    expect(answer).toEqual({ kind: 'ok', status: 200, data: DIRECTIVE, etag: '"sha256:1"' });
    expect(asked).toEqual([`${ITEMS}/directive/DIRECTIVE_010/meta`]);
  });

  it("is read at the item's own address when Charter has no other", async () => {
    const { adapter, asked } = charterAnswering({
      [`${ITEMS}/directive/DIRECTIVE_010/meta`]: NOT_SERVED,
      [`${ITEMS}/directive/DIRECTIVE_010`]: DIRECTIVE,
    });
    expect(await adapter.effectiveArtifact('a-1', 'directive', 'DIRECTIVE_010')).toEqual({ kind: 'ok', status: 200, data: DIRECTIVE, etag: '"sha256:1"' });
    expect(asked).toEqual([`${ITEMS}/directive/DIRECTIVE_010/meta`, `${ITEMS}/directive/DIRECTIVE_010`]);
  });

  it("is read at the item's own address for a kind that has no state", async () => {
    const { adapter } = charterAnswering({
      [`${ITEMS}/asset/carrier-lint/meta`]: kindNotFound('asset'),
      [`${ITEMS}/asset/carrier-lint`]: ASSET,
    });
    expect(await adapter.effectiveArtifact('a-1', 'asset', 'carrier-lint')).toMatchObject({ kind: 'ok', data: ASSET });
  });

  it('names what is missing, and asks nothing else, when there is no such item or activation', async () => {
    for (const problem of [itemNotFound('directive', 'DIRECTIVE_999'), NO_ACTIVATION]) {
      TestBed.resetTestingModule();
      const { adapter, asked } = charterAnswering({
        [`${ITEMS}/directive/DIRECTIVE_999/meta`]: problem,
        [`${ITEMS}/directive/DIRECTIVE_999`]: NOT_SERVED,
      });
      expect(await adapter.effectiveArtifact('a-1', 'directive', 'DIRECTIVE_999')).toEqual({ kind: 'refused', status: 404, problem });
      expect(asked).toHaveLength(1);
    }
  });

  it('names the kind when Charter reads it in neither place', async () => {
    const { adapter } = charterAnswering({
      [`${ITEMS}/anti_pattern/anemic-domain-model/meta`]: kindNotFound('anti_pattern'),
      [`${ITEMS}/anti_pattern/anemic-domain-model`]: NOT_SERVED,
    });
    expect(await adapter.effectiveArtifact('a-1', 'anti_pattern', 'anemic-domain-model')).toEqual({ kind: 'refused', status: 404, problem: kindNotFound('anti_pattern') });
  });

  it("gives back what the item's own address says of it", async () => {
    const malformed = { title: 'Bad Request', status: 400, detail: 'The id is not a valid asset id.' };
    const cases = [
      { kind: 'anti_pattern', first: NOT_SERVED, second: kindNotFound('anti_pattern') },
      { kind: 'asset', first: kindNotFound('asset'), second: itemNotFound('asset', 'x') },
      { kind: 'asset', first: kindNotFound('asset'), second: malformed },
      { kind: 'asset', first: kindNotFound('asset'), second: NO_SCOPE },
    ];
    for (const { kind, first, second } of cases) {
      TestBed.resetTestingModule();
      const { adapter } = charterAnswering({ [`${ITEMS}/${kind}/x/meta`]: first, [`${ITEMS}/${kind}/x`]: second });
      expect(await adapter.effectiveArtifact('a-1', kind, 'x')).toEqual({ kind: 'refused', status: second.status, problem: second });
    }
  });

  it('is not looked for elsewhere when Charter refuses for another reason', async () => {
    const unreadable = { title: 'Pack unreadable', status: 500, code: 'pack_unreadable', detail: 'The pack main cannot be read.' };
    for (const problem of [NO_SCOPE, unreadable]) {
      TestBed.resetTestingModule();
      const { adapter, asked } = charterAnswering({
        [`${ITEMS}/directive/DIRECTIVE_010/meta`]: problem,
        [`${ITEMS}/directive/DIRECTIVE_010`]: NOT_SERVED,
      });
      expect(await adapter.effectiveArtifact('a-1', 'directive', 'DIRECTIVE_010')).toEqual({ kind: 'refused', status: problem.status, problem });
      expect(asked).toHaveLength(1);
    }
  });

  it('is unavailable, not missing, when a read goes unanswered', async () => {
    const down = new TypeError('Failed to fetch');
    const first = charterAnswering({ [`${ITEMS}/directive/DIRECTIVE_010/meta`]: down, [`${ITEMS}/directive/DIRECTIVE_010`]: NOT_SERVED });
    expect(await first.adapter.effectiveArtifact('a-1', 'directive', 'DIRECTIVE_010')).toMatchObject({ kind: 'unavailable', source: 'network' });
    expect(first.asked).toHaveLength(1);

    TestBed.resetTestingModule();
    const second = charterAnswering({ [`${ITEMS}/directive/DIRECTIVE_010/meta`]: NOT_SERVED, [`${ITEMS}/directive/DIRECTIVE_010`]: down });
    expect(await second.adapter.effectiveArtifact('a-1', 'directive', 'DIRECTIVE_010')).toMatchObject({ kind: 'unavailable', source: 'network' });
  });

  it('is asked for under the encoded names, at both addresses', async () => {
    const { adapter, asked } = charterAnswering({
      '/api/charter/activations/a%2F1/artifacts/directive/D%201/meta': NOT_SERVED,
      '/api/charter/activations/a%2F1/artifacts/directive/D%201': DIRECTIVE,
    });
    expect(await adapter.effectiveArtifact('a/1', 'directive', 'D 1')).toMatchObject({ kind: 'ok' });
    expect(asked).toHaveLength(2);
  });
});
