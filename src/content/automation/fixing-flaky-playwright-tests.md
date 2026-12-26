---
title: "Fixing Flaky Playwright Tests: Root Causes & Real Fixes"
description: "A systematic playbook for diagnosing flaky Playwright tests: waits, locators, shared state, retries, and CI-only timing issues."
pubDatetime: 2026-12-26T10:15:00Z
tags: ["playwright", "flaky-tests", "debugging", "ci"]
featured: true
faq:
  - question: "What is a flaky test?"
    answer: "A test that both passes and fails on unchanged code and environment. Flakiness erodes trust in CI and hides genuine regressions."
  - question: "Are retries a fix for flaky tests?"
    answer: "No. Retries mask flakiness and slow down pipelines. Use them only as a short-term buffer while you fix the underlying cause and track the test as quarantined."
  - question: "How do I reproduce a CI-only flake?"
    answer: "Download the trace artifact from the failed CI run first, then repeat the spec locally with --repeat-each=10 and the same env/viewport settings."
---

## Start with evidence, not guesses

Before changing code, collect:

- The failed CI trace (`npx playwright show-trace trace.zip`)
- Error message and failing assertion
- Whether the failure is in UI, API, network, or teardown
- How often it happens (`npx playwright test file.spec.ts --repeat-each=10`)

Flakiness almost always comes from **uncontrolled state** or **uncontrolled time**.

## Cause 1: Arbitrary waits

```ts
// Bad: sleeps a fixed amount and hopes
await page.waitForTimeout(2000);
await expect(page.getByText("Saved")).toBeVisible();
```

```ts
// Good: wait for the condition that actually matters
await expect(page.getByText("Saved")).toBeVisible();
```

Playwright's `expect` retries until the condition holds or the timeout expires. Use `waitForURL`, `waitForResponse`, or `expect(...).toBeVisible()` instead of sleeps.

## Cause 2: Unstable locators

```ts
// Brittle
await page.locator("div.card:nth-child(3) button").click();

// Resilient
await page.getByRole("button", { name: "Delete order", exact: true }).click();
```

If there is no stable role or label, ask the team for a `data-testid` rather than relying on DOM position or generated CSS classes.

## Cause 3: Shared test state

Tests that reuse one account, one cart, or one record become order-dependent:

- Give each test its own `BrowserContext` (Playwright's default — keep it)
- Create and delete data through API fixtures
- Never assume an item is first in a list unless you sort or filter deterministically

```ts
test("archived orders are hidden", async ({ api, page }) => {
  const { id } = await (
    await api.post("/api/orders", { data: { archived: true } })
  ).json();
  try {
    await page.goto("/orders");
    await expect(page.getByText(`Order ${id}`)).toHaveCount(0);
  } finally {
    await api.delete(`/api/orders/${id}`);
  }
});
```

## Cause 4: Unhandled async work

A button click that triggers a background job may return before data settles. Wait on the observable outcome:

```ts
const [response] = await Promise.all([
  page.waitForResponse(
    r => r.url().includes("/api/orders") && r.status() === 201
  ),
  page.getByRole("button", { name: "Place order" }).click(),
]);
expect(response.ok()).toBeTruthy();
await expect(page.getByRole("status")).toContainText("Order placed");
```

## Cause 5: CI environment differences

| Symptom                     | Likely reason                | Fix                                                         |
| --------------------------- | ---------------------------- | ----------------------------------------------------------- |
| Passes locally, fails on CI | Slower CPU / tight timeouts  | Prefer web-first assertions; set reasonable `actionTimeout` |
| Wrong date or currency      | Timezone/locale mismatch     | Pin `timezoneId` and `locale` in `use`                      |
| Missing font/layout shift   | System deps differs          | `npx playwright install --with-deps`                        |
| Auth expires mid-suite      | Slow parallel run            | Refresh tokens in fixtures or use `storageState`            |
| Random 500s                 | Shared backend / rate limits | Isolate data and avoid load-heavy parallel runs             |

## Triage workflow that actually scales

1. Mark the test `@flaky` or move it to a quarantine project with an owner and a due date.
2. Attach the last three traces to the issue.
3. Fix one root cause at a time; verify with `--repeat-each=10`.
4. Remove the quarantine tag and reduce retries.

## Where to go next

- [CI/CD Integration for Playwright](/automation/ci-cd-integration-playwright)
- [Playwright Error Fixes](/automation/playwright-error-fixes)
- [Playwright Interview Questions](/interview/playwright-interview-questions)
