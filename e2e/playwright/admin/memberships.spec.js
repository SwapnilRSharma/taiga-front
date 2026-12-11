/*
 * Playwright E2E: admin memberships responsive layout & interactions
 */

const { test, expect } = require('@playwright/test');

async function loginAsAdmin(page) {
    await page.goto('/login');
    await page.waitForTimeout(1000);

    await page.waitForSelector('input[name="username"]');
    await page.waitForTimeout(1000);

    await page.fill('input[name="username"]', 'admin');
    await page.waitForTimeout(1000);

    await page.fill('input[name="password"]', '123123');
    await page.waitForTimeout(1000);

    await page.click('.submit-button');
    await page.waitForTimeout(1000);
}

async function gotoMemberships(page) {
    await page.goto('/project/project-0/admin/memberships');
    await page.waitForTimeout(1000);

    await page.waitForSelector('section[data-test="admin-memberships-table"]');
}

test.describe('admin memberships responsive layout', () => {
    test('table fits viewport on mobile and interactions work on desktop', async ({ page }) => {
        // Desktop interactions
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.waitForTimeout(1000);

        await loginAsAdmin(page);
        await gotoMemberships(page);

        const rows = page.locator('[data-test="admin-membership-row"]');
        const initialRowCount = await rows.count();
        expect(initialRowCount).toBeGreaterThan(0);

        // Toggle admin for second member if present
        const rowCount = await rows.count();
        if (rowCount > 1) {
            const secondRow = rows.nth(1);
            const adminCheckbox = secondRow.locator('.row-admin input[type="checkbox"]');

            const wasChecked = await adminCheckbox.isChecked();
            await adminCheckbox.click();
            await page.waitForTimeout(1000);

            if (wasChecked) {
                await expect(adminCheckbox).not.toBeChecked();
            } else {
                await expect(adminCheckbox).toBeChecked();
            }
        }

        // Change role for last member if role selector exists
        const lastRow = rows.nth(rowCount - 1);
        const roleSelect = lastRow.locator('.row-role select');
        if (await roleSelect.count()) {
            await roleSelect.selectOption({ index: 1 }).catch(() => {});
            await page.waitForTimeout(1000);
        }

        // Optional: trigger a status action (resend invitation) if available
        const resendButton = page.locator('.admin-membership-table .row-status .resend').first();
        if (await resendButton.count()) {
            await resendButton.click();
            await page.waitForTimeout(1000);
        }

        // Mobile layout: ensure no body-level horizontal scroll
        await page.setViewportSize({ width: 480, height: 800 });
        await page.waitForTimeout(1000);

        // Revisit memberships to apply responsive layout under mobile width
        await gotoMemberships(page);

        const hasHorizontalOverflow = await page.evaluate(() => {
            const body = document.body;
            return body.scrollWidth > body.clientWidth + 1;
        });
        expect(hasHorizontalOverflow).toBeFalsy();
    });
});
