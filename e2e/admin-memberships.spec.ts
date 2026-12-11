import { test, expect } from '@playwright/test';

// NOTE: This spec assumes the default Taiga dev stack is seeded with:
// - an "admin" user with password "123123"
// - at least one project visible on the dashboard after login.
// If those preconditions are not met the test will fail with an explicit
// message so it is clear that the environment, not the layout, is broken.
test('project members table does not overflow horizontally on narrow viewports', async ({ page }) => {
  // Narrow viewport to reproduce the original issue
  await page.setViewportSize({ width: 600, height: 800 });

  await page.goto('/');

  const usernameField = page.getByLabel(/username/i);
  const passwordField = page.getByLabel(/password/i);

  await expect(
    usernameField,
    'Expected login form at "/" (username field missing). Ensure the Taiga dev stack is running.'
  ).toBeVisible();

  // Login as the default demo user (seeded in the taiga dev stack)
  await usernameField.fill('admin');
  await passwordField.fill('123123');
  await page.getByRole('button', { name: /log in|signin|sign in/i }).click();

  // Wait for the projects dashboard to be visible
  const firstProject = page.locator('.project-name, .home-project-name').first();
  await expect(
    firstProject,
    'Expected at least one project for the demo admin user. Ensure demo data is seeded.'
  ).toBeVisible();
  await firstProject.click();

  // Go to project admin -> members/settings page
  const settingsLink = page.getByRole('link', { name: /settings|admin/i }).first();
  await expect(settingsLink).toBeVisible();
  await settingsLink.click();

  const membershipsLink = page.getByRole('link', { name: /memberships|members/i }).first();
  await expect(membershipsLink).toBeVisible();
  await membershipsLink.click();

  // Ensure the memberships table is visible
  const table = page.locator('section.admin-membership-table');
  await expect(table).toBeVisible();

  // Assert there is no horizontal overflow at the document level
  const hasHorizontalOverflow = await page.evaluate(() => {
    const root = document.scrollingElement || document.documentElement;
    return root.scrollWidth > root.clientWidth + 1;
  });
  expect(hasHorizontalOverflow).toBe(false);
});
