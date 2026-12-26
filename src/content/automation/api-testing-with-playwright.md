---
title: "API Testing with Playwright: Fixtures, Auth & Assertions"
description: "Use Playwright's APIRequestContext for fast API tests, deterministic UI setup, auth tokens, and response schema checks."
pubDatetime: 2026-12-26T10:05:00Z
tags: ["playwright", "api", "rest", "testing"]
featured: true
faq:
  - question: "Can Playwright replace Postman or Rest Assured?"
    answer: "For most REST and GraphQL test suites yes, especially when your team already runs Playwright. You get assertions, fixtures, retries, reporting, and CI integration in one tool. For dedicated API contract tooling or deep schema ecosystems, Pact or specialist tools may still complement it."
  - question: "How should I store credentials in API tests?"
    answer: "Read tokens and passwords from environment variables or a secrets manager via process.env — never commit them. Use Playwright's storageState or a per-test auth fixture to reuse authenticated contexts safely."
  - question: "Should API setup run before every UI test?"
    answer: "When it creates clean, isolated data that the test owns, yes. Use a fixture with automatic cleanup so tests do not depend on execution order or shared accounts."
---

## Why use Playwright for API testing?

Most teams reach for Playwright for browser tests and a second tool for APIs. That split creates duplicated config, separate reports, and two sets of CI steps. `APIRequestContext` lets you:

- Test endpoints directly without a browser (fast, stable, cheap)
- Seed and clean up test data for UI tests through real API calls
- Share base URL, headers, auth, and tracing with your E2E project

## Configure `use` once

```ts
// playwright.config.ts
import { defineConfig } from "@playwright/test";

export default defineConfig({
  use: {
    baseURL: process.env.API_BASE_URL ?? "http://localhost:3000",
    extraHTTPHeaders: { Accept: "application/json" },
    trace: "retain-on-failure",
  },
});
```

## A first API spec

```ts
import { expect, test } from "@playwright/test";

test("GET /api/products returns an active catalog", async ({ request }) => {
  const response = await request.get("/api/products", {
    params: { active: "true" },
  });

  expect(response.ok()).toBeTruthy();
  expect(response.status()).toBe(200);

  const body = await response.json();
  expect(Array.isArray(body.items)).toBe(true);
  expect(body.items.length).toBeGreaterThan(0);
  expect(body.items[0]).toMatchObject({
    id: expect.any(String),
    price: expect.any(Number),
  });
});
```

Prefer `expect(response.status()).toBe(200)` over asserting only `ok()` when the exact status matters.

## Authenticated requests with a fixture

```ts
// fixtures/api.ts
import { test as base, expect, type APIRequestContext } from "@playwright/test";

type Auth = {
  api: APIRequestContext;
};

export const test = base.extend<Auth>({
  api: async ({ playwright, baseURL }, use) => {
    const context = await playwright.request.newContext({
      baseURL,
      extraHTTPHeaders: {
        Authorization: `Bearer ${process.env.API_TOKEN ?? ""}`,
      },
    });
    await use(context);
    await context.dispose();
  },
});

export { expect };
```

If your app uses cookie-based auth, log in once with `request.post("/api/login")` and pass the resulting cookies into `browser.newContext({ storageState })`.

## API setup for UI tests

Instead of clicking through a slow onboarding form before every browser test, create data via API:

```ts
import { test, expect } from "../fixtures/api";

test("user sees their newly created order", async ({ api, page }) => {
  const created = await api.post("/api/orders", {
    data: { item: "Starter Kit", quantity: 1 },
  });
  expect(created.status()).toBe(201);
  const { id } = await created.json();

  try {
    await page.goto(`/orders/${id}`);
    await expect(
      page.getByRole("heading", { name: "Order details" })
    ).toBeVisible();
    await expect(page.getByText("Starter Kit")).toBeVisible();
  } finally {
    await api.delete(`/api/orders/${id}`);
  }
});
```

The `finally` block prevents leftover data even if an assertion fails.

## Add schema and contract checks

Lightweight structural assertions catch breaking changes early; a JSON Schema validator adds depth when APIs are complex:

```ts
const body = await response.json();
expect(body).toEqual(
  expect.objectContaining({
    id: expect.any(String),
    status: expect.stringMatching(/^(pending|paid|failed)$/),
    createdAt: expect.any(String),
  })
);
```

For consumer-driven contracts across services, add a dedicated contract step in CI that validates fixtures against the provider's schema.

## Good API test coverage checklist

- Happy path with valid payload and expected status
- Validation errors (400/422) for missing or malformed fields
- Authentication (401) and authorization (403) boundaries
- Idempotency and duplicate-resource behavior
- Pagination, filtering, and sorting edge cases
- Error responses (500) and retry/fallback behavior

## Where to go next

- [Page Object Model in Playwright](/automation/page-object-model-in-playwright)
- [CI/CD Integration for Playwright](/automation/ci-cd-integration-playwright)
- [API Testing Interview Questions](/interview/api-testing-interview-questions)
