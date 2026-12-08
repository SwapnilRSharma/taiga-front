// Playwright configuration for running against a live Taiga instance
// The baseURL is provided by the factory via E2E_BASE_URL. No webServer here.
// We keep tests under e2e/ and only pick files matching *.pw.spec.{ts,js}

// @ts-check
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: 'e2e',
  testMatch: ['**/*.pw.spec.{ts,js}'],
  use: {
    baseURL: process.env.E2E_BASE_URL || 'http://localhost:8080',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
});
