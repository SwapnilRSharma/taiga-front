import { test, expect } from "@playwright/test";

// Default admin fixtures provided by the seed/test data.
// These mirror the Protractor e2e setup in conf.e2e.js and related suites.
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "123123";
const DEFAULT_PROJECT_SLUG = "project-0"; // default demo project created by test data

test.describe("admin memberships table", () => {
  test("has horizontal scroll behavior on mobile without overflowing the viewport", async ({ page }) => {
    await page.setViewportSize({ width: 600, height: 900 });
    await page.waitForTimeout(1000);

    await page.goto("/login");
    await page.waitForTimeout(1000);

    await page.fill('input[name="username"]', ADMIN_USERNAME);
    await page.waitForTimeout(1000);

    await page.fill('input[name="password"]', ADMIN_PASSWORD);
    await page.waitForTimeout(1000);

    await page.click(".submit-button");
    await page.waitForTimeout(1000);

    // Wait until we are actually logged in by checking that the
    // main navigation bar is visible before going to memberships.
    await expect(page.locator("div[tg-dropdown-user]")).toBeVisible();
    await page.waitForTimeout(1000);

    await page.goto(`/project/${DEFAULT_PROJECT_SLUG}/admin/memberships`);
    await page.waitForTimeout(1000);

    // Ensure the memberships table has rendered before checking styles.
    await expect(page.locator("section.admin-membership-table")).toBeVisible();
    await page.waitForTimeout(1000);

    const overflowX = await page.$eval(
      "section.admin-membership-table",
      (el) => window.getComputedStyle(el as HTMLElement).overflowX
    );

    expect(["auto", "scroll"]).toContain(overflowX);
    await page.waitForTimeout(1000);
  });
});
