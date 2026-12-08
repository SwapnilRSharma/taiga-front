// Playwright configuration for running E2E tests against a live app URL.
// The baseURL is read from process.env.E2E_BASE_URL by the factory harness.
// No webServer is started here.

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: 'e2e/playwright',
  timeout: 60 * 1000,
  retries: 0,
  use: {
    baseURL: process.env.E2E_BASE_URL,
    trace: 'on-first-retry',
    video: 'retain-on-failure'
  },
  // Run on one desktop browser; extend if needed
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ]
});
