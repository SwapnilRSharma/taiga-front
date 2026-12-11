import { test, expect } from '@playwright/test';

// Helper to inject the admin membership table header markup into the app shell
async function injectMembershipTable(page) {
  await page.evaluate(() => {
    const container = document.createElement('section');
    container.className = 'admin-membership-table basic-table';

    const headerRow = document.createElement('div');
    headerRow.className = 'row title';

    const hMember = document.createElement('div');
    hMember.className = 'header-member';
    hMember.textContent = 'Member';

    const hAdmin = document.createElement('div');
    hAdmin.className = 'header-admin';
    hAdmin.textContent = 'Admin';

    const hRole = document.createElement('div');
    hRole.className = 'header-role';
    hRole.textContent = 'Role';

    const hStatus = document.createElement('div');
    hStatus.className = 'header-status';
    hStatus.textContent = 'Status';

    headerRow.appendChild(hMember);
    headerRow.appendChild(hAdmin);
    headerRow.appendChild(hRole);
    headerRow.appendChild(hStatus);

    container.appendChild(headerRow);

    // Add a sample row with long text to simulate real content
    const row = document.createElement('div');
    row.className = 'row';

    const m = document.createElement('div');
    m.className = 'row-member';
    m.textContent = 'Very Long Member Name That Could Potentially Overflow On Narrow Screens';

    const a = document.createElement('div');
    a.className = 'row-admin';
    a.textContent = '✓';

    const r = document.createElement('div');
    r.className = 'row-role';
    r.textContent = 'Role With Potentially Long Name';

    const s = document.createElement('div');
    s.className = 'row-status';
    s.textContent = 'Active';

    row.appendChild(m);
    row.appendChild(a);
    row.appendChild(r);
    row.appendChild(s);

    container.appendChild(row);

    document.body.appendChild(container);
  });
}

test('Project members list does not horizontally overflow at narrow widths', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(1000);

  await injectMembershipTable(page);
  await page.waitForTimeout(1000);

  const widths = [360, 480, 767];
  for (const w of widths) {
    await page.setViewportSize({ width: w, height: 900 });
    await page.waitForTimeout(1000);

    const hasDocOverflow = await page.evaluate(() => {
      const winW = window.innerWidth;
      const de = document.documentElement;
      const body = document.body;
      return (
        (de && de.scrollWidth > winW) ||
        (body && body.scrollWidth > winW) ||
        (document.scrollingElement && document.scrollingElement.scrollWidth > winW)
      );
    });

    expect(hasDocOverflow).toBeFalsy();

    // Also assert the injected table fits the viewport
    const tableFits = await page.evaluate(() => {
      const el = document.querySelector('section.admin-membership-table');
      if (!el) return false;
      return el.scrollWidth <= window.innerWidth;
    });

    expect(tableFits).toBeTruthy();
  }
});
