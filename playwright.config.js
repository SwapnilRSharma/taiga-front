// Playwright configuration to run the Taiga front dev server and test UI behavior
// Keep config minimal and focused on our single test case

// @ts-check
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: 'playwright',
  timeout: 60 * 1000,
  use: {
    baseURL: 'http://localhost:9001',
    headless: true,
  },
  webServer: {
    command: 'npx gulp',
    url: 'http://localhost:9001',
    timeout: 120 * 1000,
    reuseExistingServer: true,
  },
});
