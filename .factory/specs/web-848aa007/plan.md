# Plan — web-848aa007

<!-- factory:plan v=1 -->

## Design

Add a client-side guard to the taiga-front login form so the submit button remains disabled until both the username/email and password fields are non-empty. The existing Jade template already marks both inputs as `required`; we will leverage AngularJS form validation by assigning a form name and binding the submit button `ng-disabled` to the form’s `$invalid` state. This is minimal, self-contained, and avoids server changes.

End-to-end coverage will be implemented with Playwright against a running instance of the app. The Playwright config under `e2e/` will read `process.env.E2E_BASE_URL` as `baseURL` and must not start a `webServer`. The spec will navigate to `${E2E_BASE_URL}login`, assert the submit button is initially disabled, fill both required fields, and assert the button becomes enabled. Short `waitForTimeout(1000)` pauses will be added between steps to make the walkthrough video watchable. Selectors will target `form.login-form input[name="username"]`, `form.login-form input[name="password"]`, and `form.login-form button[type="submit"]` to remain stable.

## Tasks

- [ ] `t1` Identify login route and selectors
  - intent: Confirm the login route path (`/login`) and stable selectors for the username, password, and submit button within the existing Jade templates.
  - files: `app/partials/auth/login.jade`, `app/partials/includes/modules/login-form.jade`
  - acceptance: Route and selectors are verified; no ambiguity remains for the E2E test.
- [ ] `t2` Disable submit until both fields are filled
  - intent: Name the form (e.g., `name="loginForm"`) and bind the submit button `ng-disabled` to `loginForm.$invalid`, relying on existing `required` inputs so the button is disabled until both fields are non-empty.
  - files: `app/partials/includes/modules/login-form.jade`
  - acceptance: With both fields empty the submit is disabled; with both non-empty it becomes enabled; no backend behavior changes.
- [ ] `t3` Add Playwright setup (no webServer)
  - intent: Create `e2e/playwright.config.ts` that reads `process.env.E2E_BASE_URL` into `use.baseURL`, disables `webServer`, and enables video capture for readability.
  - files: `e2e/playwright.config.ts`
  - acceptance: Running Playwright with `-c e2e/playwright.config.ts` uses `E2E_BASE_URL` and does not attempt to start a server.
- [ ] `t4` Write Playwright E2E for login button state
  - intent: Implement a spec that goes to `${process.env.E2E_BASE_URL}login`, waits 1s, asserts submit disabled, fills username, waits 1s, fills password, waits 1s, and asserts the submit becomes enabled without submitting.
  - files: `e2e/playwright/login-button-state.spec.ts`
  - acceptance: Test fails before the UI change and passes after; video shows the described flow.
- [ ] `t5` Add npm script and brief docs
  - intent: Add an npm script to run the Playwright suite with the config, and document the `E2E_BASE_URL` requirement in `e2e/README.md` for local runs.
  - files: `package.json`, `e2e/README.md`
  - acceptance: `E2E_BASE_URL=http://localhost:XXXX npm run e2e:pw` executes the new Playwright test against a running app.
