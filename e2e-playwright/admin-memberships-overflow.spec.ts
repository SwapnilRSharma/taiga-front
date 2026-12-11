import { test, expect } from '@playwright/test';

test.describe('admin memberships layout', () => {
  test('member list does not overflow horizontally on narrow viewports', async ({ page }) => {
    // Use a viewport below the tablet breakpoint to reproduce the original issue.
    await page.setViewportSize({ width: 600, height: 800 });
    await page.waitForTimeout(1000);

    await page.goto('/login');
    await page.waitForTimeout(1000);

    await page.fill('input[name="username"]', 'admin');
    await page.waitForTimeout(1000);

    await page.fill('input[name="password"]', '123123');
    await page.waitForTimeout(1000);

    await page.click('.submit-button');
    await page.waitForTimeout(1000);

    // Navigate directly to the admin memberships page for the default project.
    await page.goto('/project/project-0/admin/memberships');
    await page.waitForTimeout(1000);

    const table = page.locator('section.admin-membership-table');
    await expect(table).toBeVisible();

    // Ensure the membership table does not overflow horizontally relative to the viewport.
    const [tableScrollWidth, viewportWidth] = await page.evaluate(() => {
      const el = document.querySelector('section.admin-membership-table') as HTMLElement | null;
      const tableWidth = el ? el.scrollWidth : 0;
      const width = window.innerWidth;
      return [tableWidth, width];
    });

    expect(tableScrollWidth).toBeLessThanOrEqual(viewportWidth + 1);

    await page.waitForTimeout(1000);
  });
});
