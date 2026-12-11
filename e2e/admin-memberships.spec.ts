import { test, expect } from '@playwright/test';

test('project members table does not overflow horizontally on narrow viewports', async ({ page }) => {
  // Narrow viewport to reproduce the original issue
  await page.setViewportSize({ width: 600, height: 800 });

  await page.goto('/');
  await page.waitForTimeout(1000);

  // Login as the default demo user (seeded in the taiga dev stack)
  await page.getByLabel(/username/i).fill('admin');
  await page.getByLabel(/password/i).fill('123123');
  await page.waitForTimeout(1000);
  await page.getByRole('button', { name: /log in|signin|sign in/i }).click();
  await page.waitForTimeout(1000);

  // Open the first project in the list
  const firstProject = page.locator('.project-name, .home-project-name').first();
  await firstProject.click();
  await page.waitForTimeout(1000);

  // Go to project admin -> members/settings page
  await page.getByRole('link', { name: /settings|admin/i }).first().click();
  await page.waitForTimeout(1000);
  await page.getByRole('link', { name: /memberships|members/i }).first().click();
  await page.waitForTimeout(1000);

  // Ensure the memberships table is visible
  const table = page.locator('section.admin-membership-table');
  await expect(table).toBeVisible();
  await page.waitForTimeout(1000);

  // Assert there is no horizontal overflow at the document level
  const hasHorizontalOverflow = await page.evaluate(() => {
    const root = document.scrollingElement || document.documentElement;
    return root.scrollWidth > root.clientWidth + 1;
  });
  expect(hasHorizontalOverflow).toBe(false);

  await page.waitForTimeout(1000);
});
