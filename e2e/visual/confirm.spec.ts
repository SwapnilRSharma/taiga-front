import { test, expect } from '@playwright/test';

test.describe('Confirm dialog visual', () => {
  test('renders epic name as bold element without literal <strong> text', async ({ page }) => {
    await page.goto('/e2e/visual/confirm-demo.html');
    await page.waitForTimeout(1000);

    const strong = page.locator('strong', { hasText: 'Design the homepage' });
    await expect(strong).toBeVisible();
    await page.waitForTimeout(1000);

    // Ensure the literal tag text is not shown anywhere
    const literalOpen = page.getByText('<strong>');
    await expect(literalOpen).toHaveCount(0);
    await page.waitForTimeout(1000);

    const literalClose = page.getByText('</strong>');
    await expect(literalClose).toHaveCount(0);
    await page.waitForTimeout(1000);
  });
});
