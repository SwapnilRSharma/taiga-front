// This test verifies that $tgConfirm renders sanitized HTML in the message area
// and that hostile payloads are neutralized (no event handlers or script execution).

const { test, expect } = require('@playwright/test');

test('Confirm dialog sanitizes and renders safe HTML', async ({ page }, testInfo) => {
  const baseURL = process.env.E2E_BASE_URL;
  expect(baseURL, 'E2E_BASE_URL must be set by the harness').toBeTruthy();

  // 1) Navigate to the running app
  await page.goto(baseURL);
  await page.waitForTimeout(1000);

  // 2) Wait for AngularJS to be ready and injector available
  await page.waitForFunction(() => {
    return (
      !!window.angular &&
      !!window.angular.element &&
      !!window.angular.element(document.body).injector()
    );
  });
  await page.waitForTimeout(1000);

  // 3) Open the confirm dialog via the real $tgConfirm service with a mixed safe+hostile payload
  const msg = 'Delete <strong>"Design the homepage"</strong>? ' +
              '<img src=x onerror="window.__pwned=1">' +
              '<script>window.__pwned_script=1<\/script>';

  await page.evaluate((message) => {
    // Clear potential signals before the test
    delete window.__pwned;
    delete window.__pwned_script;

    const injector = window.angular.element(document.body).injector();
    const $tgConfirm = injector.get('$tgConfirm');
    // Title and subtitle are plain text; message is sanitized HTML now.
    $tgConfirm.ask('Confirm', 'Please review', message);
  }, msg);
  await page.waitForTimeout(1000);

  // 4) Wait for lightbox to be open
  const lightbox = page.locator('.lightbox-generic-ask.open');
  await expect(lightbox).toBeVisible();

  // 5) Assert that a real <strong> element rendered (not literal text)
  const strongEl = lightbox.locator('.message strong');
  await expect(strongEl).toBeVisible();
  await expect(strongEl).toContainText('Design the homepage');

  // 6) Assert hostile parts are stripped and not executed
  // - No <script> element inside the message
  await expect(lightbox.locator('.message script')).toHaveCount(0);
  // - No element with inline onerror inside the message
  await expect(lightbox.locator('.message [onerror]')).toHaveCount(0);
  // - Nothing executed (window flags remain unset)
  const executedFlags = await page.evaluate(() => ({
    imgOnError: window.__pwned,
    scriptRan: window.__pwned_script
  }));
  expect(executedFlags.imgOnError, 'img onerror should not execute').toBeUndefined();
  expect(executedFlags.scriptRan, 'inline script should be stripped and not run').toBeUndefined();

  // 7) Also ensure we did not render literal tag text like "<strong>"
  const messageText = await lightbox.locator('.message').innerText();
  expect(messageText).not.toContain('<strong>');

  await page.waitForTimeout(1000);

  // 8) Close the dialog (Cancel)
  await lightbox.locator('.js-cancel').click();
  await page.waitForTimeout(1000);
});
