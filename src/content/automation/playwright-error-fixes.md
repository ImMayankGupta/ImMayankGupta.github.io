---
title: "Common Playwright Errors and How to Fix Them"
description: "Fix strict mode violations, timeouts, element detachment, net::ERR_CONNECTION_REFUSED, and webServer startup failures with real examples."
pubDatetime: 2026-12-26T10:30:00Z
tags: ["playwright", "debugging", "errors", "troubleshooting"]
faq:
  - question: "Why does Playwright say 'strict mode violation'?"
    answer: "Your locator matched more than one element. Narrow it with getByRole(...).filter(...), add an exact name, or scope to a parent container instead of using .first() blindly."
  - question: "What does 'Element is not attached to the DOM' mean?"
    answer: "The page re-rendered after your locator resolved. Re-query with web-first locators and assertions, or wait for the state transition that indicates the re-render is complete."
  - question: "Should I increase the default timeout to fix failures?"
    answer: "Only if the product legitimately needs longer. Raising timeouts usually hides a wrong locator, missing wait condition, or broken setup."
---

## 1. Strict mode violation

```text
Error: strict mode violation: locator('button') resolved to 3 elements
```

Fix by expressing **which** button you mean:

```ts
// Too broad
await page.locator("button").click();

// Specific and readable
await page.getByRole("button", { name: "Delete order", exact: true }).click();

// Or scope to a row
await page
  .getByRole("row", { name: /Starter Kit/ })
  .getByRole("button", { name: "Delete" })
  .click();
```

Avoid `.first()` as a reflex — it often hides a real ambiguity in the UI or your test data.

## 2. Timeout waiting for locator

```text
Timeout 30000ms exceeded. waiting for locator('text=Success')
```

Check in order:

1. Is the test on the right URL? `await expect(page).toHaveURL(/dashboard/);`
2. Is the text actually rendered, or is it inside an iframe/shadow DOM?
3. Did an API call fail? Check `page.on("response")` or the trace.
4. Is the selector user-facing? Switch to `getByRole` / `getByLabel`.
5. Only then consider raising `timeout` for a genuinely slow operation.

## 3. Element is detached / not visible

This happens when a component re-renders between locating and acting. Instead of grabbing an element handle early, let Playwright re-resolve:

```ts
// Risky: resolves now, acts later
const button = await page.locator("button").first();
await someAsyncSetup();
await button.click();

// Better: resolve at action time
await someAsyncSetup();
await page.getByRole("button", { name: "Continue" }).click();
```

## 4. `net::ERR_CONNECTION_REFUSED`

Your `baseURL` is wrong or the app under test is not running. In CI, configure `webServer` in `playwright.config.ts` and set `reuseExistingServer: !process.env.CI` so CI always starts a fresh server.

## 5. `webServer` failed to start

If `webServer.url` returns before the app is ready, CI proceeds too early. Point `url` at a real health-check endpoint that returns 200 only when dependencies are up, and increase `timeout` for slow cold starts.

## 6. Test timeouts from slow setup

Move repeated setup into a fixture and create data via API rather than UI clicks:

```ts
test.beforeEach(async ({ api }) => {
  const res = await api.post("/api/test-data/reset");
  expect(res.ok()).toBeTruthy();
});
```

## 7. `forbidOnly` failure on CI

```text
Error: test.only() is forbidden
```

You committed a focused test. Remove `.only`, run the full suite locally, and commit again.

## Debugging commands worth memorizing

```bash
npx playwright test --debug
npx playwright test --trace on
npx playwright show-trace test-results/.../trace.zip
npx playwright codegen http://localhost:3000
npx playwright test --repeat-each=10
```

## Where to go next

- [Fixing Flaky Playwright Tests](/automation/fixing-flaky-playwright-tests)
- [Playwright Interview Questions](/interview/playwright-interview-questions)
- [Playwright Cheatsheet](/automation/playwright-cheatsheet)
