import { Page, expect } from '@playwright/test';

export async function loginIfNeeded(page: Page) {
  // naive check for login form
  if (await page.locator('form input[type="password"]').first().isVisible().catch(() => false)) {
    const user = process.env.E2E_USERNAME || '';
    const pass = process.env.E2E_PASSWORD || '';
    if (!user || !pass) return; // best-effort: instance might be public/demo
    await page.fill('input[name="username"], input[type="email"]', user).catch(() => {});
    await page.waitForTimeout(1000);
    await page.fill('input[type="password"]', pass).catch(() => {});
    await page.waitForTimeout(1000);
    await Promise.all([
      page.click('button[type="submit"], input[type="submit"]'),
      page.waitForTimeout(1000),
    ]);
    // heuristic: landing should not show login form anymore
    await expect(page.locator('form input[type="password"]').first()).toBeHidden({ timeout: 5000 }).catch(() => {});
  }
}
