# Plan — web-0b823ffe

<!-- factory:plan v=1 -->

## Design

Identify the template and styles used for the project settings member list (likely the admin memberships partials and related `admin-membership-table` styles) and confirm how the table behaves at narrow widths today. The fix will ensure the member list content remains usable below 768px by preventing horizontal overflow while preserving the existing layout and density on wider viewports.

The main approach is to constrain the member list container/table so it does not exceed the viewport width at small breakpoints, either by enabling horizontal scrolling within the table container or by allowing key columns to wrap while keeping actions visible. We will follow existing Taiga layout and responsive patterns for tables, reusing shared helpers or breakpoints where possible so the change is consistent with the rest of the app.

We will verify the behavior manually and by adding an automated browser E2E test that drives the real app into the project member settings page at a narrow viewport and asserts that no horizontal scrollbar/overflow appears at the page level while the member list remains accessible. The test will fail if the CSS change is reverted.

## Tasks

- [ ] `t1` Analyze current project member list layout and styles
  - intent: Locate the project settings member list template and SCSS, understand its DOM structure and current responsive behavior, and confirm how and where horizontal overflow occurs on narrow viewports.
  - files: `app/partials/admin/admin-memberships.jade`, `app/partials/includes/modules/admin/admin-membership-table.jade`, `app/styles/modules/admin/admin-membership-table.scss`, `app/styles/layout/admin-memberships.scss`
  - acceptance: We have a clear mapping of the member list markup, key CSS classes, and the specific elements causing overflow below 768px.
- [ ] `t2` Implement CSS adjustments to prevent horizontal overflow
  - intent: Update the member list container/table styles to ensure the table fits within the viewport at widths below 768px (via wrapping and/or internal scrolling) without degrading the existing layout at larger widths.
  - files: `app/styles/modules/admin/admin-membership-table.scss`, `app/styles/layout/admin-memberships.scss`
  - acceptance: On narrow screens the member list no longer causes horizontal page overflow, and on wider screens the layout and alignment remain unchanged.
- [ ] `t3` Update/extend member list markup if needed for responsiveness
  - intent: Make minimal, backwards-compatible tweaks to the member list Jade templates only if required to support the new responsive behavior (for example, adding wrapper elements or classes consistent with existing patterns).
  - files: `app/partials/admin/admin-memberships.jade`, `app/partials/includes/modules/admin/admin-membership-table.jade`
  - acceptance: The member list continues to render correctly, with any new wrappers or classes integrated cleanly and used by the updated styles.
- [ ] `t4` Add or update unit/component tests for membership UI behavior
  - intent: Strengthen existing membership-related tests or add focused tests where appropriate to cover any logic or template changes that support the responsive fix.
  - files: `app/coffee/modules/admin/memberships.coffee`, `app/modules/**/members*.spec.coffee`
  - acceptance: Relevant automated tests pass and capture the expected structure/behavior of the member list after the change.
- [ ] `t5` Add Playwright E2E coverage for member list responsiveness
  - intent: Create a Playwright E2E test that logs into the app, navigates to a project’s member settings page, sets a viewport width below 768px, and verifies that the page does not horizontally overflow while the member list remains scrollable/usable within its container.
  - files: `e2e/suites/admin/members.e2e.js`, `e2e/helpers/admin-memberships.js`
  - acceptance: The new E2E test passes with the fix, fails if the CSS changes are reverted, and runs as part of the standard E2E suite.
- [ ] `t6` Manual cross-browser and viewport verification
  - intent: Manually verify the member list page across common browsers and a range of viewport widths (including below and above 768px) to ensure there is no regression in layout or usability.
  - acceptance: The member list behaves correctly without horizontal overflow on supported browsers and devices, and there are no visible regressions in the admin membership views.
