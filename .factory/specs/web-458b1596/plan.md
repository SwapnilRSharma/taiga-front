# Plan — web-458b1596

<!-- factory:plan v=1 -->

## Design

Trim the search query in the Discover Search flow at the point where navigation and fetching are triggered. Specifically, in `DiscoverSearchController.onChangeFilter`, compute a trimmed version of `q`; if it is empty, return early without updating the route or firing a search. Otherwise, set `@.q` to the trimmed value, update the route params, and proceed with the existing fetch path. This confines the behavior change to user-initiated submissions and avoids altering initial page-load behavior.

Add a Playwright E2E test that runs against a live app. The Playwright config will read `baseURL` from `process.env.E2E_BASE_URL` and will not start any web server. The spec navigates to `${E2E_BASE_URL}discover/search`, types only spaces in the search input, submits, pauses with `waitForTimeout(1000)` to make the video watchable, and asserts that: 1) the URL does not change, and 2) no search results network request to the projects endpoint (discover mode) occurs during the submission window.

## Tasks

- [ ] `t1` Trim and guard in DiscoverSearchController
  - intent: Trim whitespace from the submitted query and skip navigation/search when the trimmed query is empty.
  - files: `app/modules/discover/discover-search/discover-search.controller.coffee`
  - acceptance: Submitting only spaces from Discover search does not change the URL nor trigger a projects search request.
- [ ] `t2` Add Playwright test setup (no webServer)
  - intent: Introduce Playwright with a config that reads `baseURL` from `process.env.E2E_BASE_URL` and does not define a `webServer`.
  - files: `playwright.config.ts`, `package.json`
  - acceptance: `npx playwright test` reads `E2E_BASE_URL` for `baseURL` and runs without attempting to start a server.
- [ ] `t3` Write E2E proving no-op on whitespace submit
  - intent: Add a Playwright spec under `e2e/` that navigates to `discover/search`, types only spaces, submits, includes `waitForTimeout(1000)` pauses, and asserts no navigation and no projects search request occurs during submission.
  - files: `e2e/whitespace-discover-search.spec.ts`
  - acceptance: When `E2E_BASE_URL` points to a running app, the test passes only with the code change and fails if reverted (i.e., it detects a navigation or projects request previously triggered by whitespace).
- [ ] `t4` Add npm script for Playwright E2E
  - intent: Provide a convenient script to run the E2E against a running app.
  - files: `package.json`
  - acceptance: Running `E2E_BASE_URL=http://localhost:9001/ npm run test:e2e` executes the Playwright suite against the provided base URL.
