import { defineConfig, devices } from '@playwright/test';

// Read base URL from environment; tests will navigate relative to this.
const baseURL = process.env.E2E_BASE_URL;

export default defineConfig({
  testDir: __dirname,
  timeout: 30_000,
  use: {
    baseURL,
    video: 'on',
    trace: 'on',
    screenshot: 'only-on-failure',
  },
  // Do not start a webServer here; the app must already be running at E2E_BASE_URL
  // projects allow local debugging in different browsers if desired
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
