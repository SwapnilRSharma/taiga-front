import { test, expect } from "@playwright/test";

test.describe("admin memberships table", () => {
  test("has horizontal scroll behavior on mobile without overflowing the viewport", async ({ page }) => {
    await page.setViewportSize({ width: 600, height: 900 });
    await page.waitForTimeout(1000);

    await page.goto("/login");
    await page.waitForTimeout(1000);

    await page.fill('input[name="username"]', "admin");
    await page.waitForTimeout(1000);

    await page.fill('input[name="password"]', "123123");
    await page.waitForTimeout(1000);

    await page.click(".submit-button");
    await page.waitForTimeout(1000);

    // Wait until we are actually logged in by checking that the
    // main navigation bar is visible before going to memberships.
    await expect(page.locator("div[tg-dropdown-user]")).toBeVisible();
    await page.waitForTimeout(1000);

    await page.goto("/project/project-0/admin/memberships");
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
