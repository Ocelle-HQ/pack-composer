import { defineConfig, devices } from '@playwright/test';

const PORT = 4320;
const URL = `http://localhost:${PORT}`;

/** Browser checks against the fixture build: no Charter and no host is needed. */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: true,
  reporter: 'list',
  use: { baseURL: URL },
  projects: (['light', 'dark'] as const).map((colorScheme) => ({
    name: colorScheme,
    use: { ...devices['Desktop Chrome'], colorScheme },
  })),
  webServer: {
    command: `npm start -- --configuration fixture --port ${PORT}`,
    url: URL,
    // Another application on this port must fail the run, not be checked in our place.
    reuseExistingServer: false,
  },
});
