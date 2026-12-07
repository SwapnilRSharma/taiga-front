/*
 * Verifies that $tgConfirm.ask renders HTML inside the message area, not raw tags.
 * We trigger the lightbox programmatically to avoid relying on backend data.
 */
const { test, expect } = require('@playwright/test');

test('confirm message renders HTML from translation', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(1000);

  // Ensure Angular is bootstrapped and open a confirm dialog with an HTML tag in message
  await page.evaluate(() => {
    const $injector = window.angular && window.angular.element(document.body).injector();
    if (!$injector) {
      throw new Error('Angular injector not available');
    }
    const $tgConfirm = $injector.get('$tgConfirm');
    $tgConfirm.ask(
      'Test Title',
      null,
      'Are you sure you want to remove relationship with <strong id="e2e-epic-name">Sample Epic</strong>?'
    );
  });

  await page.waitForTimeout(1000);

  const lightbox = page.locator('.lightbox-generic-ask');
  await expect(lightbox).toBeVisible();
  await page.waitForTimeout(1000);

  // The message should contain a <strong> element, not escaped text
  const strongCount = await page.locator('.lightbox-generic-ask .message strong#e2e-epic-name').count();
  expect(strongCount).toBe(1);
  await page.waitForTimeout(1000);

  // Close the dialog to leave the app clean
  await page.click('.lightbox-generic-ask .js-cancel');
  await page.waitForTimeout(1000);
});
