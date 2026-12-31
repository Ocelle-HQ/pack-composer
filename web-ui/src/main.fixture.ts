import { mergeApplicationConfig } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

import { App } from './app/app';
import { appConfig } from './app/app.config';
import { CharterPort } from './app/features/charter/data-access/charter-port';
import { FixtureCharterPort } from './app/features/charter/testing';

/**
 * The real application answered from fixtures, for the browser checks: no
 * Charter and no host. Only the `fixture` build configuration starts here;
 * production never imports this file.
 */
bootstrapApplication(
  App,
  mergeApplicationConfig(appConfig, {
    providers: [{ provide: CharterPort, useValue: new FixtureCharterPort() }],
  }),
).catch((err) => console.error(err));
