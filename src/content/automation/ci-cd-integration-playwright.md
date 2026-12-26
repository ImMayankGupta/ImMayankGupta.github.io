---
title: "CI/CD Integration for Playwright: Fast, Reliable Quality Gates"
description: "Run Playwright in GitHub Actions with sharding, browser caching, trace artifacts, and separate smoke vs regression gates."
pubDatetime: 2026-12-26T10:10:00Z
tags: ["playwright", "ci", "github-actions", "devops"]
featured: true
faq:
  - question: "Should E2E tests run on every commit?"
    answer: "Run a small @smoke suite on every pull request and the full regression suite on merge to main (or nightly). This keeps feedback fast without sacrificing broad coverage."
  - question: "How many shards should I use?"
    answer: "Start with 2–4 shards and measure. Sharding adds worker overhead, so increase only while total wall-clock time keeps dropping and CI remain stable."
  - question: "Why do tests pass locally but fail in CI?"
    answer: "Common causes are different viewport/timezone, missing fonts or browser deps, slower CPU causing tight timeouts, shared test data, and environment variables that exist locally but not in CI."
---

## The goal of CI testing

A CI pipeline should answer one question quickly: **is this change safe to merge?** That means fast signal on pull requests, reproducible environments, and enough artifacts to debug failures without rerunning locally.

## A production-ready config

```ts
// playwright.config.ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI
    ? [["github"], ["html", { open: "never" }], ["list"]]
    : "list",
  use: {
    baseURL: process.env.BASE_URL ?? "http://localhost:3000",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run start",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
```

`forbidOnly` prevents a developer from accidentally committing `test.only` and silently skipping the rest of the suite.

## GitHub Actions workflow with sharding

```yaml
name: Playwright Tests
on:
  pull_request:
  push:
    branches: [main]

jobs:
  smoke:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test --grep @smoke
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: smoke-report
          path: playwright-report/
          retention-days: 7

  regression:
    if: github.event_name == 'push'
    runs-on: ubuntu-latest
    strategy:
      fail-fast: false
      matrix:
        shard: [1, 2, 3, 4]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test --shard=${{ matrix.shard }}/4
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: blob-report-${{ matrix.shard }}
          path: blob-report/
```

For merged blob reports across shards, use Playwright's `merge-reports` command in a final job.

## Tag strategy: `@smoke`, `@regression`, `@api`

```ts
test("user can sign in", { tag: "@smoke" }, async ({ page }) => {
  // critical path
});
```

Keep the smoke tag genuinely small — roughly the top 10–20% of journeys that tell you the build is usable.

## Debugging CI-only failures

1. Open the uploaded HTML report or trace with `npx playwright show-trace trace.zip`.
2. Compare timezone, locale, and viewport between local and CI.
3. Check that tests create and delete their own data.
4. Look for tight timeouts caused by slower CI CPUs; use web-first assertions instead of raising every timeout.
5. Capture console and network errors in your fixtures for faster triage.

## Retries: use them deliberately

Retries absorb transient infrastructure hiccups, **not** real product bugs. Track flaky tests explicitly, quarantine repeat offenders with an owner, and delete the retry once the root cause is fixed.

## Where to go next

- [Fixing Flaky Playwright Tests](/automation/fixing-flaky-playwright-tests)
- [API Testing with Playwright](/automation/api-testing-with-playwright)
- [Playwright Error Fixes](/automation/playwright-error-fixes)
