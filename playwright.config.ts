import { defineConfig } from '@playwright/test';

const baseURL = process.env.E2E_BASE_URL;

export default defineConfig({
  testDir: 'e2e',
  use: {
    baseURL,
    trace: 'on',
    video: 'on',
  },
});
