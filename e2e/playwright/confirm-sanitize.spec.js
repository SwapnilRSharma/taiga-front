const { test, expect } = require('@playwright/test');

const E2E_BASE_URL = process.env.E2E_BASE_URL;

test('Confirm dialog sanitizes HTML and preserves safe formatting', async ({ page }) => {
  expect(E2E_BASE_URL).toBeTruthy();

  await page.goto(E2E_BASE_URL);
  await page.waitForTimeout(1000);

  // Wait for AngularJS and injector to be ready
  await page.waitForFunction(() => {
    return window.angular && angular.element(document.body).injector();
  }, { timeout: 20000 });

  // Guard to detect any unexpected JS execution from payload
  await page.evaluate(() => { window.__pwned = false; });

  const message =
    'Delete <strong>"Design the homepage"</strong>? ' +
    '<img src=x onerror="window.__pwned = true">' +
    '<script>window.__pwned = true</script>';

  // Open the confirm dialog via the real service
  await page.evaluate((msg) => {
    const $tgConfirm = angular.element(document.body).injector().get('$tgConfirm');
    $tgConfirm.ask('Confirm', '', msg);
  }, message);
  await page.waitForTimeout(1000);

  const lightbox = page.locator('.lightbox-generic-ask');
  await expect(lightbox).toBeVisible({ timeout: 10000 });

  const messageBox = lightbox.locator('.message');

  // Assert a real <strong> element is rendered (not literal text)
  await expect(messageBox.locator('strong')).toHaveCount(1);
  await expect(messageBox).not.toContainText('<strong>');
  const innerHTML = await messageBox.evaluate((el) => el.innerHTML);
  expect(innerHTML).toContain('<strong>');
  expect(innerHTML).not.toContain('&lt;strong&gt;');

  // Ensure script tags are stripped out by sanitizer
  await expect(messageBox.locator('script')).toHaveCount(0);

  // Give time in case any onerror would have fired; it must not
  await page.waitForTimeout(1000);
  const pwned = await page.evaluate(() => window.__pwned === true);
  expect(pwned).toBeFalsy();

  // Close the dialog (cancel/close) for a tidy exit
  const cancelBtn = lightbox.locator('.js-cancel, .close');
  if (await cancelBtn.count()) {
    await cancelBtn.first().click();
    await page.waitForTimeout(1000);
  }
  await expect(lightbox).toBeHidden({ timeout: 10000 });
});
