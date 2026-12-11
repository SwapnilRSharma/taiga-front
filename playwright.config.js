// @ts-check
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: 'playwright',
  timeout: 60_000,
  use: {
    baseURL: 'http://localhost:9001',
    headless: true,
  },
  webServer: {
    command: 'npx gulp',
    url: 'http://localhost:9001',
    timeout: 120_000,
    reuseExistingServer: true,
  },
});
