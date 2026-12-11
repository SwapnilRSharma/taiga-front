import { test, expect } from '@playwright/test';

test('memberships table does not cause horizontal page overflow on narrow viewports', async ({ page }) => {

  // Use the default admin account that the Taiga E2E stack seeds
  // (see taiga-front's conf.e2e.js). This avoids relying on the
  // public registration flow, which may be disabled.
  const username = 'admin';
  const password = '123123';
  const projectName = `pw-project-${Date.now()}`;
  const projectSlug = `admin-${projectName}`;

  // Use a narrow viewport to reproduce the original overflow.
  await page.setViewportSize({ width: 600, height: 900 });

  // Log in via the real UI.
  // Use a path relative to E2E_BASE_URL so we stay inside the
  // environment preview prefix (which includes /environments/.../preview/9000).
  await page.goto('./login');

  // Wait for the login form to be ready.
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.locator('input[name="username"]')).toBeVisible();

  await page.fill('input[name="username"]', username);
  await page.fill('input[name="password"]', password);

  await Promise.all([
    page.waitForNavigation(),
    page.click('.submit-button'),
  ]);

  // After login we should land on the home/dashboard.
  await expect(page).toHaveURL(/\/$/);

  // Create a new Scrum project through the standard project-creation UI.
  await page.goto('./project/new');
  await expect(page).toHaveURL(/\/project\/new$/);
  await expect(page.locator('.e2e-create-project-scrum')).toBeVisible();

  await page.click('.e2e-create-project-scrum');
  await expect(page.locator('.e2e-create-project-title')).toBeVisible();

  await page.fill('.e2e-create-project-title', projectName);
  await page.fill('.e2e-create-project-description', 'Playwright memberships overflow test project');

  await Promise.all([
    page.waitForURL(new RegExp(`/project/${projectSlug}/`)),
    page.click('.e2e-create-project-action-submit'),
  ]);

  // Navigate to the admin memberships page for this project.
  await page.goto(`./project/${encodeURIComponent(projectSlug)}/admin/memberships`);
  await expect(page).toHaveURL(new RegExp(`/project/${projectSlug}/admin/memberships`));

  await page.waitForSelector('.admin-membership-table');

  // Assert that the overall page no longer overflows horizontally at this
  // width.
  const pageOverflows = await page.evaluate(() => {
    const doc = document.documentElement;
    return doc.scrollWidth > doc.clientWidth + 1;
  });

  expect(pageOverflows).toBeFalsy();

   // Also verify that a slightly wider but still narrow viewport doesn't
   // reintroduce horizontal overflow at the page level.
  await page.setViewportSize({ width: 800, height: 900 });

  const pageOverflowsAt800 = await page.evaluate(() => {
    const doc = document.documentElement;
    return doc.scrollWidth > doc.clientWidth + 1;
  });

  expect(pageOverflowsAt800).toBeFalsy();

  // Leave the final state visible in the video.
  await page.waitForTimeout(1000);
});
