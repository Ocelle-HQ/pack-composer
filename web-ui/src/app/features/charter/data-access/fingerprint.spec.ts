import { TestBed } from '@angular/core/testing';

import { CharterHttpAdapter, FETCH } from './charter-http.adapter';

describe('The fingerprint of the packs that Charter read', () => {
  afterEach(() => TestBed.resetTestingModule());

  function read(headers: Record<string, string>) {
    const answer = async () => new Response(JSON.stringify({ items: [] }), { headers });
    TestBed.configureTestingModule({ providers: [CharterHttpAdapter, { provide: FETCH, useValue: answer }] });
    return TestBed.inject(CharterHttpAdapter).packArtifacts('foundation');
  }

  it('is handed on with the answer', async () => {
    expect(await read({ 'Charter-Source-Fingerprint': 'sha256:f1' })).toMatchObject({ kind: 'ok', fingerprint: 'sha256:f1' });
  });

  it('is absent when Charter sent none', async () => {
    const result = await read({ etag: '"sha256:1"' });
    expect(result).toMatchObject({ kind: 'ok', etag: '"sha256:1"' });
    expect('fingerprint' in result ? result.fingerprint : undefined).toBeUndefined();
  });
});
