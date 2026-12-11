import { test, expect } from "@playwright/test";

test("project memberships table does not overflow horizontally on narrow viewports", async ({ page }) => {
  // Start from login page using the seeded admin user.
  await page.goto("/#/login");
  await page.waitForTimeout(1000);

  await page.fill('input[name="username"]', "admin");
  await page.waitForTimeout(1000);

  await page.fill('input[name="password"]', "123123");
  await page.waitForTimeout(1000);

  await page.click(".submit-button");
  await page.waitForTimeout(1000);

  // Go directly to the project members admin page used in existing e2e tests.
  await page.goto("/#/project/project-0/admin/memberships");
  await page.waitForTimeout(1000);

  // Simulate a narrow mobile viewport where the bug used to appear.
  await page.setViewportSize({ width: 375, height: 800 });
  await page.waitForTimeout(1000);

  const table = page.locator("section.admin-membership-table");
  await expect(table).toBeVisible();
  await page.waitForTimeout(1000);

  const scrollWidth = await table.evaluate((el) => el.scrollWidth);
  const clientWidth = await table.evaluate((el) => el.clientWidth);
  await page.waitForTimeout(1000);

  // The table content should fit within its own width without horizontal overflow.
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
  await page.waitForTimeout(1000);
});
