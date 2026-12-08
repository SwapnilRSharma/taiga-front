# Taiga e2e tests #

### Setup ###

```
npm install
npm install -g protractor
npm install -g mocha
npm install -g babel

webdriver-manager update
```

### Usage ###

After taiga-back and taiga-front are running

```
webdriver-manager start
```

run test:

```
protractor conf.e2e.js --suite=suiteName
```

### Playwright (new)

Run the Playwright E2E tests against a running instance of the app.

Requirements:
- The app must already be running and accessible.
- Set `E2E_BASE_URL` to the app base URL (include protocol and host, e.g. `http://localhost:9001`).

Usage:

```
E2E_BASE_URL=http://localhost:9001 npm run e2e:pw
```

Notes:
- The Playwright config is at `e2e/playwright.config.ts` and does not start a server.
- Videos and traces are recorded for each test run for easier debugging.
