import { test, expect } from '@playwright/test';

test.describe('Login submit enablement', () => {
  test('submit stays disabled until both fields are filled', async ({ page }) => {
    // Navigate to /login relative to baseURL from config
    await page.goto('/login');
    await page.waitForTimeout(1000);

    const username = page.locator('form.login-form input[name="username"]');
    const password = page.locator('form.login-form input[name="password"]');
    const submit = page.locator('form.login-form button[type="submit"]');

    await expect(submit).toBeDisabled();

    await username.fill('demo');
    await page.waitForTimeout(1000);

    // Still disabled with only one field filled
    await expect(submit).toBeDisabled();

    await password.fill('secret');
    await page.waitForTimeout(1000);

    await expect(submit).toBeEnabled();
  });
});
