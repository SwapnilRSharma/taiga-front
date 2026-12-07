# Playwright E2E (Factory-Only)

This directory contains Playwright-based E2E tests used by the factory for verification. They are not wired into the project's CI and Playwright is not declared as a devDependency.

Run locally (optional):

1. Install Playwright in your environment: `npm i -D @playwright/test && npx playwright install`
2. Start the app as usual.
3. Execute tests: `npx playwright test e2e/playwright`

Note: The main project E2E setup remains Protractor-based as documented in `e2e/README.md`.
