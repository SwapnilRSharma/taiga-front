// Playwright configuration for Taiga front-end
// Uses the existing gulp dev server on port 9001.

const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
    testDir: './e2e/playwright',
    // Allow extra time for the gulp dev server + initial Angular bootstrap.
    timeout: 180000,
    expect: {
        timeout: 30000,
    },
    use: {
        baseURL: 'http://localhost:9001/',
        video: 'on',
        trace: 'on',
    },
    webServer: {
        command: 'npm start',
        port: 9001,
        reuseExistingServer: !process.env.CI,
    },
});
