import { test, expect } from '@playwright/test'

const E2E_BASE_URL = process.env.E2E_BASE_URL

test('Confirm dialog sanitizes HTML message and blocks scripts/handlers', async ({ page }) => {
  if (!E2E_BASE_URL) throw new Error('E2E_BASE_URL environment variable is required')

  // Navigate to the running app
  await page.goto(E2E_BASE_URL)
  await page.waitForTimeout(1000)

  // Wait for AngularJS injector to be ready
  await page.waitForFunction(() => (window as any).angular && (window as any).angular.element(document.body).injector())
  await page.waitForTimeout(1000)

  // Guard to detect any unexpected script/onerror execution
  await page.evaluate(() => {
    ;(window as any).__xssFired = false
  })

  const benign = 'Delete <strong>"Design the homepage"</strong>?'
  const hostile = '<img src=x onerror="window.__xssFired = true"><script>window.__xssFired = true</script>'
  const message = `${benign} ${hostile}`

  // Open the real confirm dialog through the real Angular service
  await page.evaluate((msg) => {
    const injector = (window as any).angular.element(document.body).injector()
    const $tgConfirm = injector.get('$tgConfirm')
    $tgConfirm.ask('Delete', 'Please confirm', msg)
  }, message)
  await page.waitForTimeout(1000)

  const lightbox = page.locator('.lightbox-generic-ask')
  await expect(lightbox).toBeVisible()

  const messageEl = lightbox.locator('.message')

  // Assert that a real <strong> element is rendered with expected text
  await expect(messageEl.locator('strong')).toHaveText('"Design the homepage"')

  // Ensure we did not render literal tag text
  await expect(messageEl).not.toContainText('<strong>')

  // Ensure script tags are stripped entirely
  await expect(messageEl.locator('script')).toHaveCount(0)

  // If any <img> remains, ensure dangerous handlers are stripped
  const imgCount = await messageEl.locator('img').count()
  for (let i = 0; i < imgCount; i++) {
    await expect(messageEl.locator('img').nth(i)).not.toHaveAttribute('onerror', /.+/)
  }

  // Ensure nothing executed
  const xssFired = await page.evaluate(() => (window as any).__xssFired === true)
  expect(xssFired).toBeFalsy()

  // Close dialog for cleanliness
  await lightbox.locator('.js-cancel').click()
  await page.waitForTimeout(1000)
  await expect(lightbox).toBeHidden()
})
