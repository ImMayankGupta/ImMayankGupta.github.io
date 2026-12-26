---
title: "Playwright Cheatsheet for SDETs"
description: "A compact copy-paste reference for Playwright locators, assertions, fixtures, API requests, config, and CLI commands."
pubDatetime: 2026-12-26T10:55:00Z
tags: ["playwright", "cheatsheet", "typescript", "resources"]
faq:
  - question: "Which locator should I use first in Playwright?"
    answer: "Prefer getByRole with an accessible name, then getByLabel, getByText, getByPlaceholder, getByAltText, and getByTestId. Avoid raw CSS/XPath unless no user-facing attribute exists."
---

## Locators

```ts
page.getByRole("button", { name: "Submit", exact: true });
page.getByRole("heading", { name: /dashboard/i });
page.getByLabel("Email address");
page.getByPlaceholder("Search orders");
page.getByText("Order confirmed");
page.getByTestId("checkout-total");

// Scope to a container
page
  .getByRole("row", { name: /Starter Kit/ })
  .getByRole("button", { name: "Delete" });

// Filter among matches
page.getByRole("listitem").filter({ hasText: "In progress" });
```

## Actions

```ts
await page.goto("/orders");
await page.getByLabel("Email").fill("qa@example.com");
await page.getByLabel("Email").clear();
await page.getByRole("combobox", { name: "Country" }).selectOption("IN");
await page.getByLabel("Subscribe").check();
await page.getByRole("button", { name: "Save" }).click();
await page.keyboard.press("Enter");
```

## Assertions (auto-retrying)

```ts
await expect(page).toHaveURL(/\/dashboard/);
await expect(page).toHaveTitle(/Dashboard/);
await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
await expect(page.getByRole("alert")).toContainText("Saved");
await expect(page.getByRole("button", { name: "Save" })).toBeEnabled();
await expect(page.getByRole("listitem")).toHaveCount(3);
```

## Waits (only when asserting is not enough)

```ts
await page.waitForURL("**/dashboard");
await page.waitForResponse(r => r.url().includes("/api/orders") && r.ok());
await expect
  .poll(async () => (await api.get("/api/status")).status())
  .toBe(200);
```

Avoid `page.waitForTimeout()` in finished tests.

## API requests

```ts
const res = await request.post("/api/orders", {
  data: { item: "Starter Kit", quantity: 1 },
});
expect(res.status()).toBe(201);
const { id } = await res.json();
```

## Playwright config essentials

```ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL: "http://localhost:3000",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
```

## CLI commands

```bash
npx playwright test
npx playwright test tests/login.spec.ts
npx playwright test --grep @smoke
npx playwright test --shard=1/4
npx playwright test --repeat-each=10
npx playwright test --debug
npx playwright show-trace path/to/trace.zip
npx playwright codegen http://localhost:3000
npx playwright install --with-deps
```

## Related guides

- [Page Object Model in Playwright](/automation/page-object-model-in-playwright)
- [API Testing with Playwright](/automation/api-testing-with-playwright)
- [Common Playwright Errors](/automation/playwright-error-fixes)
- [QA Engineer Cheatsheet](/automation/qa-engineer-cheatsheet)
