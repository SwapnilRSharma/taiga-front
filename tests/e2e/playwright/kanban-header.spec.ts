import { test, expect } from '@playwright/test';

async function measureHeaderTop(page) {
  return await page.evaluate(() => {
    const el = document.querySelector('.kanban-table-header') as HTMLElement | null;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return Math.round(rect.top);
  });
}

test.describe('Kanban header compactness', () => {
  async function gotoKanban(page, slug: string) {
    await page.goto(`/project/${slug}/kanban`, { waitUntil: 'load' });
    // Wait for the Kanban header to be in the DOM and visible
    await page.waitForSelector('.kanban-table-header', { state: 'visible' });
    // Ensure it is brought into view to exercise sticky positioning
    await page.locator('.kanban-table-header').scrollIntoViewIfNeeded();
  }

  test('desktop header gap is compact (<=80px)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await gotoKanban(page, 'project-3'); // public seeded project
    const top = await measureHeaderTop(page);
    expect(top).not.toBeNull();
    expect(top!).toBeLessThanOrEqual(80);
  });

  test('narrow header gap is compact (<=120px)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await gotoKanban(page, 'project-3'); // public seeded project
    const top = await measureHeaderTop(page);
    expect(top).not.toBeNull();
    expect(top!).toBeLessThanOrEqual(120);
  });

  test('swimlane title does not overlap sticky table header', async ({ page }) => {
    // Try a seeded project likely to have swimlanes; fall back to skip if not present
    await page.setViewportSize({ width: 1280, height: 800 });
    await gotoKanban(page, 'project-0');

    const swimlaneTitle = page.locator('.kanban-swimlane-title');
    const header = page.locator('.kanban-table-header');

    // If swimlanes are not enabled for this seeded project, skip gracefully
    const hasSwimlanes = await swimlaneTitle.first().isVisible().catch(() => false);
    test.skip(!hasSwimlanes, 'No swimlanes available in seeded project');

    await swimlaneTitle.first().scrollIntoViewIfNeeded();
    await page.waitForSelector('.kanban-swimlane-title', { state: 'visible' });

    const overlap = await page.evaluate(() => {
      const headerEl = document.querySelector('.kanban-table-header') as HTMLElement | null;
      const swimEl = document.querySelector('.kanban-swimlane-title') as HTMLElement | null;
      if (!headerEl || !swimEl) return null;
      const h = headerEl.getBoundingClientRect();
      const s = swimEl.getBoundingClientRect();
      // Check if rectangles overlap vertically
      const verticallyOverlaps = !(h.bottom <= s.top || s.bottom <= h.top);
      // Also ensure swimlane sits below header when sticky
      const swimBelowHeader = s.top >= h.bottom - 1; // allow 1px tolerance
      return { verticallyOverlaps, swimBelowHeader };
    });

    expect(overlap).not.toBeNull();
    expect(overlap!.verticallyOverlaps).toBeFalsy();
    expect(overlap!.swimBelowHeader).toBeTruthy();
  });
});
