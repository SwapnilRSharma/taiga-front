import type { Page } from '@playwright/test';

export async function mountKanbanHeaderFixture(page: Page, opts?: { title?: string }) {
  const title = opts?.title ?? 'Kanban';
  // We inject minimal DOM that matches the real classnames so app CSS applies.
  await page.evaluate((t) => {
    const root = document.createElement('div');
    root.innerHTML = `
      <section class="main kanban">
        <div class="kanban-header">
          <header><h1>${t}</h1></header>
          <div class="taskboard-actions">
            <div class="kanban-table-options-start">
              <button class="btn-filter"><span class="text">Filters</span></button>
              <tg-input-search></tg-input-search>
            </div>
            <div class="kanban-table-options-end">
              <div class="board-zoom">
                <div class="board-zoom-title">Zoom</div>
                <label class="zoom-radio"><input type="radio" checked /><div class="checkmark"><span>1x</span></div></label>
                <label class="zoom-radio"><input type="radio" /><div class="checkmark"><span>2x</span></div></label>
                <label class="zoom-radio"><input type="radio" /><div class="checkmark"><span>3x</span></div></label>
                <label class="zoom-radio"><input type="radio" /><div class="checkmark"><span>4x</span></div></label>
              </div>
            </div>
          </div>
        </div>
        <div class="kanban-manager expanded">
          <div class="kanban-table">
            <div class="kanban-table-header">
              <div class="kanban-table-inner">
                <h2 class="task-colum-name"><div class="deco-square"></div><div class="title"><div class="name">To Do</div></div><div class="options"></div></h2>
                <h2 class="task-colum-name"><div class="deco-square"></div><div class="title"><div class="name">Doing</div></div><div class="options"></div></h2>
                <h2 class="task-colum-name"><div class="deco-square"></div><div class="title"><div class="name">Done</div></div><div class="options"></div></h2>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
    document.body.innerHTML = '';
    document.body.appendChild(root);
  }, title);
}
