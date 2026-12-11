// This Playwright config drives the running taiga-front stack using E2E_BASE_URL.
// No webServer is defined here because the factory provides a live URL.

// @ts-check
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
    testDir: './e2e/playwright',
    timeout: 30_000,
    use: {
        // The factory sets this when re-running the tests against the live stack.
        baseURL: process.env.E2E_BASE_URL,
        video: 'on',
        trace: 'on',
        launchOptions: {
            // Slow down each action so the recorded video is watchable.
            slowMo: 1000,
        },
    },
});
