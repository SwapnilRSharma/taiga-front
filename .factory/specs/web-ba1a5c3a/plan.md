# Plan — web-ba1a5c3a

<!-- factory:plan v=1 -->

## Design

Tighten the Kanban board header to reclaim vertical space so more cards are visible. Consolidate the page title, filters, search, and zoom controls into a single flexible row at typical desktop widths; allow graceful wrapping on narrow screens. If the standalone "Kanban" title is redundant with navigation context, remove it in this view; otherwise, place it inline at the start of the controls row.

Reduce excess vertical padding/margins in the Kanban header/container and align sticky offsets so columns begin closer to the top. Keep styles consistent with Taiga’s SCSS variables and patterns and adjust RTL rules. Verify swimlane mode still behaves correctly with sticky headers. 

Add a Playwright E2E test that opens a project’s Kanban board and asserts the header is compact by measuring the distance from the top of the viewport to the start of the columns header under a standard viewport; seed any needed data via the existing e2e helpers/CLI.

## Tasks

- [ ] `t1` Consolidate Kanban header layout
  - intent: Put the page title (or drop it if redundant), filter toggle, search, and zoom control on the same row and allow wrapping on small screens; remove extra vertical gaps.
  - files: `app/partials/kanban/kanban.jade`, `app/modules/components/board-zoom/board-zoom.jade`, `app/styles/layout/kanban.scss`, `app/modules/components/board-zoom/board-zoom.scss`
  - acceptance: On ≥1024px width, title+filters+search+zoom render on one row; on narrow screens they wrap to at most two rows without adding large vertical gaps.
- [ ] `t2` Reduce header/container spacing and align sticky offsets
  - intent: Decrease top padding/margins in `.kanban` and `.kanban-header`, tighten spacing in `.taskboard-actions`, and adjust sticky/top offsets so the columns start near the top in both normal and swimlane modes.
  - files: `app/styles/layout/kanban.scss`, `app/styles/modules/kanban/kanban-table.scss`
  - acceptance: With viewport 1280×800, the distance from the top of the viewport to the top of `.kanban-table-header` is ≤80px; no overlap with sticky swimlane titles.
- [ ] `t3` RTL and responsive adjustments
  - intent: Update RTL-specific rules so the compact header remains aligned and mirrored correctly; verify wrap behavior does not break in RTL.
  - files: `app/styles/layout/rtl.scss`
  - acceptance: In RTL, filters/search/zoom align correctly with compact spacing; no visual regressions in header layout across common breakpoints.
- [ ] `t4` Accessibility and semantics pass
  - intent: Preserve accessible labels/titles on filter and zoom controls, keep logical tab order after layout changes, and avoid conveying meaning via spacing alone.
  - files: `app/modules/components/board-zoom/board-zoom.jade`, `app/partials/kanban/kanban.jade`
  - acceptance: Controls remain keyboard-accessible with labels/tooltips; no new Axe/aria violations in the header region.
- [ ] `t5` Add Playwright test runner scaffolding
  - intent: Add Playwright as a dev dependency with `playwright.config` using a webServer or environment host; create helpers to log in/seed data via existing e2e CLI/utilities.
  - files: `package.json`, `playwright.config.ts`, `tests/e2e/playwright/helpers/**`
  - acceptance: `npx playwright test` starts the app or targets configured host and runs tests headless in CI.
- [ ] `t6` Write Playwright test for compact Kanban header
  - intent: Open a seeded project’s Kanban board, wait for columns to render, measure the gap from the viewport top to `.kanban-table-header`, and assert it is within the compact threshold; include at least desktop and a narrow width.
  - files: `tests/e2e/playwright/kanban-header.spec.ts`
  - acceptance: Test passes with compact header (≤80px at 1280×800; ≤120px at ~375–414px widths) and fails if old spacing is restored.
