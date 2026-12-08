import { test, expect } from '@playwright/test';
import { loginIfNeeded } from './utils/auth';

const pslug = process.env.E2E_PROJECT_SLUG || '';
const usref = process.env.E2E_US_REF || '';

test('direct US detail route renders full page', async ({ page }) => {
  test.skip(!pslug || !usref, 'E2E_PROJECT_SLUG and E2E_US_REF are required for this test');

  await page.goto(`/project/${pslug}/us/${usref}`);
  await page.waitForTimeout(1000);
  await loginIfNeeded(page);
  await page.waitForTimeout(1000);

  // The full-page detail has wrapper with ng-controller="UserStoryDetailController"
  await expect(page.locator('.wrapper .main.detail')).toBeVisible();
  await page.waitForTimeout(1000);
});
