// E2E test to verify $tgConfirm uses sanitized HTML for messages
// It drives the real running app; baseURL comes from process.env.E2E_BASE_URL
const { test, expect } = require('@playwright/test');

test('Confirm dialog sanitizes message HTML and strips scripts/handlers', async ({ page, baseURL }) => {
  if (!baseURL) throw new Error('E2E_BASE_URL is not set');

  // Navigate to the running app and wait a moment for the video to be watchable
  await page.goto(baseURL);
  await page.waitForTimeout(1000);

  // Wait for AngularJS to finish bootstrapping
  await page.waitForFunction(() => !!(window.angular && angular.element(document.body).injector()));
  await page.waitForTimeout(1000);

  const safe = 'Delete <strong>"Design the homepage"</strong>?';
  const hostile = '<img src=x onerror="window.__xss=1"><script>window.__xss2=1</script>pwn';

  // Open generic ask dialog with a mix of safe and hostile content
  await page.evaluate(([safeMsg, hostileMsg]) => {
    // Reset any potential flags if a prior run polluted the window
    try { delete window.__xss; } catch (e) {}
    try { delete window.__xss2; } catch (e) {}
    const $tgConfirm = angular.element(document.body).injector().get('$tgConfirm');
    $tgConfirm.ask('Confirm Delete', '', `${safeMsg} ${hostileMsg}`);
  }, [safe, hostile]);
  await page.waitForTimeout(1000);

  const ask = page.locator('.lightbox-generic-ask');
  await expect(ask).toBeVisible();

  // A real <strong> element should be rendered, not literal "<strong>" text
  await expect(ask.locator('.message >> strong')).toHaveText('"Design the homepage"');
  await expect(ask.locator('.message')).not.toContainText('<strong>');

  // Hostile <script> tags should be stripped and never present in the DOM
  await expect(ask.locator('.message script')).toHaveCount(0);

  // onerror handler should not have executed and the inline <script> should not run
  const flagsAfterAsk = await page.evaluate(() => ({ x1: window.__xss, x2: window.__xss2 }));
  expect(flagsAfterAsk.x1).toBeUndefined();
  expect(flagsAfterAsk.x2).toBeUndefined();

  // Close the dialog
  await ask.locator('.js-cancel').click();
  await page.waitForTimeout(1000);

  // Open delete dialog with hostile content only and verify again
  await page.evaluate((hostileMsg) => {
    const $tgConfirm = angular.element(document.body).injector().get('$tgConfirm');
    $tgConfirm.askDelete('Confirm Delete', '', hostileMsg);
  }, hostile);
  await page.waitForTimeout(1000);

  const del = page.locator('.lightbox-generic-delete');
  await expect(del).toBeVisible();
  await expect(del.locator('.message script')).toHaveCount(0);

  // Ensure no execution has happened either
  const flagsAfterDelete = await page.evaluate(() => ({ x1: window.__xss, x2: window.__xss2 }));
  expect(flagsAfterDelete.x1).toBeUndefined();
  expect(flagsAfterDelete.x2).toBeUndefined();

  await del.locator('.js-cancel').click();
  await page.waitForTimeout(1000);
});
