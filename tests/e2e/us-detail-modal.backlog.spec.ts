import { test, expect } from '@playwright/test';
import { loginIfNeeded } from './utils/auth';

const pslug = process.env.E2E_PROJECT_SLUG || '';

test('open US detail modal from Backlog and preserve scroll', async ({ page }) => {
  test.skip(!pslug, 'E2E_PROJECT_SLUG is required for this test');

  await page.goto(`/project/${pslug}/backlog`);
  await page.waitForTimeout(1000);
  await loginIfNeeded(page);
  await page.waitForTimeout(1000);

  // Enable the modal toggle if not enabled
  const toggleInput = page.locator('#open-in-modal-input-backlog');
  if (await toggleInput.isVisible()) {
    const checked = await toggleInput.isChecked();
    if (!checked) {
      await page.click('label[for="open-in-modal-input-backlog"]');
      await page.waitForTimeout(1000);
    }
  }

  const beforeScroll = await page.evaluate(() => window.scrollY);

  const firstRowLink = page.locator('.user-story-link').first();
  await expect(firstRowLink).toBeVisible();
  const subject = (await firstRowLink.textContent())?.trim() || '';
  await firstRowLink.click();
  await page.waitForTimeout(1000);

  const modal = page.locator('.lightbox-us-detail.open');
  await expect(modal).toBeVisible();
  if (subject) {
    await expect(modal).toContainText(subject.slice(0, Math.min(20, subject.length)));
  }

  await page.keyboard.press('Escape');
  await page.waitForTimeout(1000);
  const afterScroll = await page.evaluate(() => window.scrollY);
  expect(Math.abs(afterScroll - beforeScroll)).toBeLessThan(5);
});
