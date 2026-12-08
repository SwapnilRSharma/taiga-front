import { test, expect } from '@playwright/test';

const baseURL = process.env.E2E_BASE_URL;

test.describe('Discover Search whitespace submit', () => {
  test.skip(!baseURL, 'E2E_BASE_URL is required to run this test against a live app');

  test('does not navigate or fetch on whitespace-only submission', async ({ page }) => {
    // Track whether any discover projects search request was made
    let sawDiscoverProjects = false;
    const requestListener = (req: any) => {
      const url = req.url();
      if (req.method() === 'GET' && url.includes('/projects') && url.includes('discover_mode=true')) {
        sawDiscoverProjects = true;
      }
    };
    page.on('request', requestListener);

    // 1. Navigate to discover search
    await page.goto('/discover/search');
    await page.waitForTimeout(1000);

    const initialUrl = page.url();

    // 2. Type only spaces
    const input = page.locator('input[name="search"]');
    await input.click();
    await page.waitForTimeout(1000);
    await input.fill('   ');
    await page.waitForTimeout(1000);

    // 3. Submit (press Enter)
    await input.press('Enter');
    await page.waitForTimeout(1000);

    // 4. Assert URL has not changed
    await expect(page).toHaveURL(initialUrl);

    // 5. Assert no discover projects request was fired
    expect(sawDiscoverProjects).toBeFalsy();

    // Remove listener to avoid side effects in other tests
    page.off('request', requestListener);
  });
});
