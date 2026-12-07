import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e/visual',
  use: {
    baseURL: 'http://localhost:8080',
    headless: true,
    video: 'on',
    trace: 'off',
  },
  webServer: {
    command: 'python3 -m http.server 8080',
    url: 'http://localhost:8080',
    reuseExistingServer: true,
    timeout: 120000,
  },
});
