// E2E test to verify that $tgConfirm sanitizes message HTML properly.
// It drives the running app specified by E2E_BASE_URL; no static replicas.
const { test, expect } = require('@playwright/test');

test('Confirm dialog sanitizes HTML (allows <strong>, strips scripts/handlers)', async ({ page }) => {
  const baseURL = process.env.E2E_BASE_URL || test.info().config.use.baseURL;
  if (!baseURL) {
    test.fail(true, 'E2E_BASE_URL is not set; this test requires a running app.');
    return;
  }

  // Navigate to the app root
  await page.goto(baseURL);
  await page.waitForTimeout(1000);

  // Wait for Angular to be available and bootstrapped
  await page.waitForFunction(() => window.angular && angular.element(document.body).injector());

  // Prepare global sentinels to detect any hostile code execution
  await page.evaluate(() => {
    delete window.__pwned;
    delete window.__pwned_script;
  });

  const benign = 'Delete <strong>"Design the homepage"</strong>?';
  const hostile = '<img src=x onerror="window.__pwned=1"><script>window.__pwned_script=1<\/script>';
  const message = `${benign} ${hostile}`;

  // Invoke the real $tgConfirm service from the running Angular app
  await page.evaluate((msg) => {
    const $tgConfirm = angular.element(document.body).injector().get('$tgConfirm');
    // Open delete confirmation with our crafted message
    $tgConfirm.askDelete('Delete', 'Are you sure?', msg);
  }, message);
  await page.waitForTimeout(1000);

  // Confirm dialog should be visible
  const dialog = page.locator('.lightbox-generic-delete');
  await expect(dialog).toBeVisible();

  // Assert that a real <strong> element rendered (not literal text)
  const strong = dialog.locator('.message strong');
  await expect(strong).toHaveText(/Design the homepage/);

  // Assert that hostile payloads were removed or neutralized
  await expect(dialog.locator('.message script')).toHaveCount(0);
  await expect(dialog.locator('.message img[onerror]')).toHaveCount(0);

  // Also assert that nothing executed
  const executed = await page.evaluate(() => Boolean(window.__pwned || window.__pwned_script));
  expect(executed).toBe(false);

  // Close the dialog for a clean end state
  await dialog.locator('.js-cancel').click();
  await page.waitForTimeout(1000);
});
