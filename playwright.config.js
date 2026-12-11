// @ts-check

/** @type {import('@playwright/test').PlaywrightTestConfig} */
const config = {
    testDir: 'playwright',
    use: {
        baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:4173',
        video: 'on',
        trace: 'on'
    },
    webServer: {
        command: 'npx gulp deploy && npx http-server dist -p 4173 -c-1',
        url: 'http://127.0.0.1:4173',
        reuseExistingServer: !process.env.CI
    }
};

module.exports = config;
