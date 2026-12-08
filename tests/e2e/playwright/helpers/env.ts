export function baseUrl() {
  return process.env.E2E_BASE_URL || 'http://localhost:9001';
}

export async function gotoHome(page: import('@playwright/test').Page) {
  await page.goto('/');
  await page.waitForTimeout(1000);
}
