import { test, expect } from '@playwright/test';
import { gotoHome } from './helpers/env';
import { mountKanbanHeaderFixture } from './helpers/kanban-fixture';

async function measureHeaderTop(page) {
  return await page.evaluate(() => {
    const el = document.querySelector('.kanban-table-header') as HTMLElement | null;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return Math.round(rect.top);
  });
}

test.describe('Kanban header compactness', () => {
  test('desktop header gap is compact (<=80px)', async ({ page }) => {
    await test.step('open home', async () => {
      await gotoHome(page);
      await page.waitForTimeout(1000);
    });

    await test.step('mount header fixture', async () => {
      await mountKanbanHeaderFixture(page, { title: 'Kanban' });
      await page.waitForTimeout(1000);
    });

    await test.step('set desktop viewport', async () => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.waitForTimeout(1000);
    });

    const top = await measureHeaderTop(page);
    expect(top).not.toBeNull();
    expect(top!).toBeLessThanOrEqual(80);
  });

  test('narrow header gap is compact (<=120px)', async ({ page }) => {
    await gotoHome(page);
    await page.waitForTimeout(1000);

    await mountKanbanHeaderFixture(page, { title: 'Kanban' });
    await page.waitForTimeout(1000);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(1000);

    const top = await measureHeaderTop(page);
    expect(top).not.toBeNull();
    expect(top!).toBeLessThanOrEqual(120);
  });
});
