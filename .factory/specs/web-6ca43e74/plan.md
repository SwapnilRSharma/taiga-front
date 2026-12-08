# Plan — web-6ca43e74

<!-- factory:plan v=1 -->

## Design

Add an option to open a User Story detail in a modal overlay on top of the current board, reusing existing Taiga AngularJS components. Implement a dedicated lightbox directive and template that render the current User Story using the existing UserStoryDetailController and the same detail layout, but inside a modal container. The board page (Kanban/Backlog) remains mounted, so scroll position and active filters are naturally preserved. Keep the existing full-page route /project/:pslug/us/:usref working unchanged.

Expose a user-controlled toggle on both Kanban and Backlog headers (persisted in $tgStorage) to choose modal vs navigation. When enabled, intercept clicks on User Story links in cards/rows and open the lightbox via tgLightboxFactory instead of routing; modified-click behaviors (Ctrl/Cmd/Mouse Middle) still perform regular navigation. The lightbox follows existing close semantics (ESC, close button) and does not alter location or filters. No deep-linking to the modal is introduced to minimize risk.

Add a Playwright E2E that runs against an existing base URL (from E2E_BASE_URL) without starting a webServer. The test seeds or logs in via the app/API, navigates to a project Kanban or Backlog, enables the toggle, clicks a User Story to verify the modal opens with the correct subject, and confirms the board’s scroll position remains unchanged after close. The PR description will include “Closes #285”.

## Tasks

- [ ] `t1` Create US detail lightbox (directive + template)
  - intent: Provide a modal overlay that renders the existing User Story detail using UserStoryDetailController, opened via tgLightboxFactory.
  - files: `app/partials/us/us-detail-lightbox.jade`, `app/coffee/modules/userstories/us-detail-lightbox.coffee`
  - acceptance: Opening the lightbox shows the same fields as the full page for a given US; ESC closes it.
- [ ] `t2` Persisted preference to open in modal
  - intent: Add a stored flag (via $tgStorage) to control whether US links open in a modal or navigate, defaulting to off.
  - files: `app/coffee/modules/kanban/main.coffee`, `app/coffee/modules/backlog/main.coffee`
  - acceptance: Toggling the flag changes behavior immediately and persists across reloads per user/browser.
- [ ] `t3` UI toggle in Kanban and Backlog headers
  - intent: Add a small toggle/button “Open details in modal” to each board header to control the preference from t2.
  - files: `app/partials/kanban/kanban.jade`, `app/partials/backlog/backlog.jade`
  - acceptance: The toggle appears on both views, reflects current state, and updates the stored preference when changed.
- [ ] `t4` Intercept US link clicks on boards
  - intent: Intercept clicks on User Story links in Kanban cards and Backlog rows; if preference is on and click is a plain left-click, prevent navigation and open the lightbox; preserve modified-click behavior.
  - files: `app/modules/components/card/card-templates/card-title.jade`, `app/partials/includes/components/backlog-row.jade`, `app/coffee/modules/common/us-modal-link.directive.coffee`
  - acceptance: With preference on, a plain click opens the modal; Ctrl/Cmd/middle-click still navigates; with preference off, behavior is unchanged.
- [ ] `t5` Lightbox wiring and context safety
  - intent: Ensure the lightbox receives project slug and US ref, loads attachments/comments, and does not disturb board scroll/filters; confirm close events restore focus.
  - files: `app/coffee/modules/userstories/us-detail-lightbox.coffee`, `app/partials/us/us-detail-lightbox.jade`
  - acceptance: The lightbox content matches the full detail; after closing, the board remains at the same scroll with filters intact.
- [ ] `t6` Keep full-page route working
  - intent: Verify no regression to existing route /project/:pslug/us/:usref and related navigation from other areas.
  - acceptance: Direct navigation to a US detail URL renders the full page as before.
- [ ] `t7` Playwright setup (no webServer)
  - intent: Add Playwright config using baseURL from E2E_BASE_URL and a minimal test harness; do not start a server.
  - files: `playwright.config.ts`, `tests/e2e/utils/auth.ts`
  - acceptance: Running Playwright picks up baseURL from E2E_BASE_URL and can make requests to it.
- [ ] `t8` Playwright E2E: open US detail modal from Kanban
  - intent: Seed/login, navigate to a project Kanban, enable the modal toggle, click a US card title, assert the modal appears with the correct subject and that closing preserves scroll position.
  - files: `tests/e2e/us-detail-modal.kanban.spec.ts`
  - acceptance: Test passes against a populated instance; fails if modal behavior is removed.
- [ ] `t9` Playwright E2E: open US detail modal from Backlog
  - intent: Repeat t8 on Backlog list to cover both entry points.
  - files: `tests/e2e/us-detail-modal.backlog.spec.ts`
  - acceptance: Test passes against a populated instance; fails if modal behavior is removed.
