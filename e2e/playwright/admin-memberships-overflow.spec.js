/*
 * This source code is licensed under the terms of the
 * GNU Affero General Public License found in the LICENSE file in
 * the root directory of this source tree.
 *
 * Copyright (c) 2021-present Kaleidos INC
 */

const { test, expect } = require('@playwright/test');

test.describe('admin memberships layout', () => {
    test('does not cause page horizontal overflow on narrow viewports', async ({ page }) => {
        // Use a narrow viewport to reproduce the original issue (< 768px).
        await page.setViewportSize({ width: 600, height: 800 });
        await page.waitForTimeout(1000);

        // Log in as the default admin user, same as the legacy Protractor suite.
        await page.goto('/login');
        await page.waitForTimeout(1000);

        await page.fill('input[name="username"]', 'admin');
        await page.waitForTimeout(1000);

        await page.fill('input[name="password"]', '123123');
        await page.waitForTimeout(1000);

        await page.click('.submit-button');
        await page.waitForTimeout(1000);

        // Navigate directly to the project memberships admin page.
        await page.goto('/project/project-0/admin/memberships');
        await page.waitForTimeout(1000);

        // Wait for the membership table to be visible so styles are applied.
        await page.locator('section.admin-membership-table').waitFor({ state: 'visible' });
        await page.waitForTimeout(1000);

        // Verify that the top-level document does not require horizontal scrolling.
        const [scrollWidth, clientWidth] = await Promise.all([
            page.evaluate(() => document.documentElement.scrollWidth),
            page.evaluate(() => document.documentElement.clientWidth),
        ]);

        await expect(scrollWidth, 'page should not require horizontal scroll at narrow widths').toBeLessThanOrEqual(clientWidth);
        await page.waitForTimeout(1000);
    });
});
