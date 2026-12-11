/*
 * Playwright E2E for admin memberships responsive table.
 */

import { test, expect } from '@playwright/test';

test.describe('admin memberships responsive table', () => {
    test('does not overflow page horizontally on mobile', async ({ page }) => {
        await page.setViewportSize({ width: 600, height: 800 });

        await page.goto('/project/project-0/admin/memberships');
        await page.waitForTimeout(1000);

        const pageOverflows = await page.evaluate(() => {
            return document.documentElement.scrollWidth > window.innerWidth + 1;
        });
        await page.waitForTimeout(1000);
        expect(pageOverflows).toBeFalsy();

        const hasTable = await page.locator('.admin-membership-table-wrapper, .admin-membership-table').first().isVisible();
        await page.waitForTimeout(1000);
        expect(hasTable).toBeTruthy();

        const tableWithinViewport = await page.evaluate(() => {
            const el = document.querySelector('.admin-membership-table-wrapper') ||
                document.querySelector('.admin-membership-table');
            if (!el) return null;
            const rect = (el as HTMLElement).getBoundingClientRect();
            return rect.left >= 0 && rect.right <= window.innerWidth + 1;
        });
        await page.waitForTimeout(1000);
        expect(tableWithinViewport).not.toBeNull();
        expect(tableWithinViewport).toBeTruthy();
    });
});
