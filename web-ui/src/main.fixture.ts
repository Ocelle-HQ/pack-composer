import { mergeApplicationConfig } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

import { App } from './app/app';
import { appConfig } from './app/app.config';
import { CharterPort } from './app/features/charter/data-access/charter-port';
import { ok } from './app/features/charter/data-access/result';
import { FixtureCharterPort } from './app/features/charter/testing';

/**
 * The real application answered from fixtures, for the browser checks: no
 * Charter and no host. Only the `fixture` build configuration starts here;
 * production never imports this file.
 */
bootstrapApplication(
  App,
  mergeApplicationConfig(appConfig, {
    providers: [
      {
        provide: CharterPort,
        // The default answers for these three are empty, and an empty panel checks nothing.
        useFactory: () =>
          new FixtureCharterPort({
            packPresets: ok({
              items: [
                {
                  id: 'starter',
                  description: 'The directives to begin with.',
                  activatedDirectives: [
                    { id: 'DIRECTIVE_001', mustHave: true },
                    { id: 'DIRECTIVE_002', mustHave: false },
                  ],
                },
              ],
            }),
            artifactReferences: ok({
              items: [
                {
                  reference: 'DIRECTIVE_002',
                  relation: 'requires',
                  holdingPack: { packId: 'foundation' },
                },
                { reference: 'DIRECTIVE_099', relation: 'suggests' },
              ],
            }),
            tensions: ok({
              activationId: 'my-project',
              revision: 'sha256:aaa',
              governanceFingerprint: 'sha256:fff',
              tensions: [{ summary: 'Two directives pull apart' }],
              findings: [{ summary: 'One directive names a missing tactic' }],
            }),
          }),
      },
    ],
  }),
).catch((err) => console.error(err));
