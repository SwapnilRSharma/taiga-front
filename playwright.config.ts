import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e/playwright',
  timeout: 30_000,
  use: {
    // The factory provides E2E_BASE_URL pointing at the running stack
    // (taiga-gateway on port 9000). Tests should always drive that.
    baseURL: process.env.E2E_BASE_URL,
    video: 'on',
    trace: 'on',
    launchOptions: {
      // Slow each action so the recorded video is a readable walkthrough.
      slowMo: 1000,
    },
  },
});
