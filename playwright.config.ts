import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  use: {
    baseURL: process.env.E2E_BASE_URL,
    video: 'on',
    trace: 'on',
    launchOptions: {
      slowMo: 1000,
    },
  },
});
