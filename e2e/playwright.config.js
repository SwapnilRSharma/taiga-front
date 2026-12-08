const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: __dirname + '/playwright',
  timeout: 60000,
  use: {
    // MUST come from the environment; no webServer here
    baseURL: process.env.E2E_BASE_URL,
    video: 'retain-on-failure',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  reporter: [['list']],
});
