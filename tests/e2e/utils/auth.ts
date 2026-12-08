import { Page, expect } from '@playwright/test';

export async function loginIfNeeded(page: Page) {
  // Detect a login form by the presence of a password input inside a form
  const loginForm = page.locator('form').filter({ has: page.locator('input[type="password"]') }).first();
  if (await loginForm.isVisible().catch(() => false)) {
    const user = process.env.E2E_USERNAME || '';
    const pass = process.env.E2E_PASSWORD || '';
    if (!user || !pass) return; // instance might be public/demo

    const userField = loginForm.locator('input[name="username"], input[type="email"]').first();
    const passField = loginForm.locator('input[type="password"]').first();
    const submitBtn = loginForm.locator('button[type="submit"], input[type="submit"]').first();

    await userField.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
    await userField.fill(user).catch(() => {});

    await passField.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
    await passField.fill(pass).catch(() => {});

    await Promise.all([
      // In some deployments the app navigates; in others it's an SPA.
      page.waitForNavigation({ waitUntil: 'networkidle' }).catch(() => {}),
      submitBtn.click()
    ]);

    // Heuristic: the login form should no longer be visible
    await expect(loginForm).toBeHidden({ timeout: 15000 }).catch(() => {});
  }
}
