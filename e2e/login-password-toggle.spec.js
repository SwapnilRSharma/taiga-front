// E2E: verifies show/hide password toggle on the real login page
const { test, expect } = require('@playwright/test');

test('Login: password toggle switches type password<->text', async ({ page }) => {
  const baseURL = process.env.E2E_BASE_URL;
  if (!baseURL) throw new Error('E2E_BASE_URL is not set');

  await page.goto(`${baseURL.replace(/\/$/, '')}/login`);
  await page.waitForTimeout(1000);

  const passwordInput = page.locator('form.login-form input[name="password"]');
  await expect(passwordInput).toHaveAttribute('type', 'password');

  const toggle = page.getByTestId('password-toggle');
  await toggle.click();
  await page.waitForTimeout(1000);

  await expect(passwordInput).toHaveAttribute('type', 'text');
  await page.waitForTimeout(1000);
});
