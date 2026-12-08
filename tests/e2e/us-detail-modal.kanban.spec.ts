import { test, expect } from '@playwright/test';
import { loginIfNeeded } from './utils/auth';

const pslug = process.env.E2E_PROJECT_SLUG || '';

test('open US detail modal from Kanban and preserve scroll', async ({ page }) => {
  test.skip(!pslug, 'E2E_PROJECT_SLUG is required for this test');

  // Go to kanban
  await page.goto(`/project/${pslug}/kanban`);
  await page.waitForTimeout(1000);
  await loginIfNeeded(page);
  await page.waitForTimeout(1000);

  // Enable the modal toggle if not enabled
  const toggleInput = page.locator('#open-in-modal-input');
  if (await toggleInput.isVisible()) {
    const checked = await toggleInput.isChecked();
    if (!checked) {
      await page.click('label[for="open-in-modal-input"]');
      await page.waitForTimeout(1000);
    }
  }

  // Capture scroll position
  const beforeScroll = await page.evaluate(() => window.scrollY);

  // Grab first card subject and click
  const firstCardLink = page.locator('h2.card-title a').first();
  await expect(firstCardLink).toBeVisible();
  const subject = (await firstCardLink.textContent())?.trim() || '';
  await firstCardLink.click();
  await page.waitForTimeout(1000);

  // Assert modal shown and subject present
  const modal = page.locator('.lightbox-us-detail.open');
  await expect(modal).toBeVisible();
  if (subject) {
    await expect(modal).toContainText(subject.slice(0, Math.min(20, subject.length)));
  }

  // Close and verify scroll
  await page.keyboard.press('Escape');
  await page.waitForTimeout(1000);
  const afterScroll = await page.evaluate(() => window.scrollY);
  expect(Math.abs(afterScroll - beforeScroll)).toBeLessThan(5);
});
