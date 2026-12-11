# Plan — web-883354c9

<!-- factory:plan v=1 -->

## Design

The project member list page in project settings is implemented as a flex-based `.admin-membership-table.basic-table` with fixed `flex-basis` and `min-width` values on the member/role/admin/status columns. On narrow viewports these fixed widths force the table to overflow horizontally. The fix is to introduce responsive styles so the table layout adapts below a breakpoint (e.g. 768px) by allowing columns to shrink, wrap, or stack while keeping the wider desktop layout unchanged.

We will add mobile-specific rules to `admin-membership-table.scss` (and, if needed, the surrounding `admin-membership` layout styles) that change the flex configuration for `.row` and its child columns under the mobile breakpoint: relaxing `min-width` and `flex-basis`, adjusting alignment, and allowing text to wrap. If overflow control is still needed, we will confine horizontal scrolling to the table container rather than the full page. The Jade template will remain largely the same, only tweaked if required to support a stacked layout via additional wrappers or utility classes.

To guard against regressions, we will exercise the memberships admin page across viewport sizes with Playwright E2E tests, using the existing e2e admin helpers where possible. The tests will assert that the membership table stays within the viewport at narrow widths (no body-level horizontal scroll) and that the desktop layout and behaviors (toggling admin, changing role, status actions) continue to work.

## Tasks

- [ ] `t1` Analyze current memberships layout and overflow behavior
  - intent: Inspect the memberships admin page in the running app across viewport sizes to confirm where and why horizontal overflow occurs and document any constraints from shared table/layout styles.
  - files: `app/partials/admin/admin-memberships.jade`, `app/partials/includes/modules/admin/admin-membership-table.jade`, `app/styles/modules/admin/admin-membership-table.scss`, `app/styles/layout/admin-memberships.scss`
  - acceptance: Root cause of horizontal overflow is clearly understood with notes on which selectors and properties must change.
- [ ] `t2` Implement responsive CSS for memberships table
  - intent: Update the memberships table and related layout SCSS to behave responsively below the chosen breakpoint, eliminating horizontal overflow on narrow viewports while preserving the existing desktop appearance.
  - files: `app/styles/modules/admin/admin-membership-table.scss`, `app/styles/layout/admin-memberships.scss`
  - acceptance: On a narrow viewport (< 768px) the memberships table no longer forces body-level horizontal scrolling, and on wider viewports the layout matches current production behavior.
- [ ] `t3` Adjust markup if needed for mobile-friendly layout
  - intent: Make minimal, backward-compatible tweaks to the memberships Jade templates to better support wrapping or stacking of columns on small screens, such as adding semantic wrappers or utility classes used only by the new responsive styles.
  - files: `app/partials/admin/admin-memberships.jade`, `app/partials/includes/modules/admin/admin-membership-table.jade`
  - acceptance: Any template changes are reflected correctly on both desktop and mobile layouts without changing visible behavior except improved responsiveness.
- [ ] `t4` Add/extend Playwright E2E coverage for memberships page
  - intent: Create or update Playwright tests to visit the project membership admin page, set mobile and desktop viewports, and verify that on mobile there is no horizontal overflow while key interactions like toggling admin and changing role still function.
  - files: `e2e/suites/admin/members.e2e.js`, `e2e/helpers/admin-memberships.js`, `e2e/playwright/*`
  - acceptance: New or updated Playwright tests fail against the old layout with horizontal overflow and pass after the responsive changes, covering both narrow and wide viewport behaviors.
- [ ] `t5` Run test suite and perform manual UI checks
  - intent: Execute the relevant automated test suites (unit/e2e/Playwright) and manually check the memberships page at representative viewport widths to ensure there are no regressions.
  - files: `package.json`, `e2e/*`
  - acceptance: All targeted tests pass and manual inspection confirms the memberships table fits within the viewport on narrow screens and remains correct on larger screens.
