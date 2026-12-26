---
title: "Page Object Model in Playwright: A Practical Guide"
description: "Build maintainable Playwright suites with page objects, fixtures, locators, and typed actions — plus common POM mistakes to avoid."
pubDatetime: 2026-12-26T10:00:00Z
tags: ["playwright", "pom", "typescript", "best-practices"]
featured: true
faq:
  - question: "Should every page have a page object?"
    answer: "No. Create a page object only for pages or components with reusable interactions and meaningful business actions. Thin, single-use pages do not need an extra abstraction layer."
  - question: "Should page objects contain assertions?"
    answer: "Expose locator getters and action methods from the page object, and keep business assertions in the test (or in a dedicated expect-method when the invariant is reused). This keeps tests readable and assertions easy to audit."
  - question: "Is POM still useful with Playwright's auto-waiting locators?"
    answer: "Yes — the value shifts from manual wait handling to keeping selectors centralized, reducing duplication, and expressing user actions in domain language."
---

## Why POM still matters in Playwright

Playwright's locators already auto-wait and retry, so the old reason for wrapping every click in a helper is gone. What does not go away is **selector duplication** and **test churn**: when a login form's label changes, you want to update one file, not thirty specs.

A good page object is a thin, reusable interface to a page or component. It answers: "What can a user do here?" — not "How do I wait 2 seconds?"

## A clean folder layout

```text
tests/
  login.spec.ts
  checkout.spec.ts
pages/
  base.page.ts
  login.page.ts
  dashboard.page.ts
fixtures/
  test.ts
playwright.config.ts
```

## Step 1: Centralize locators in the page class

```ts
import { expect, type Locator, type Page } from "@playwright/test";

export class LoginPage {
  readonly page: Page;
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;

  constructor(page: Page) {
    this.page = page;
    this.email = page.getByRole("textbox", { name: "Email" });
    this.password = page.getByLabel("Password");
    this.submit = page.getByRole("button", { name: "Sign in" });
  }

  async goto() {
    await this.page.goto("/login");
  }

  async signIn(email: string, password: string) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }

  async expectErrorMessage(text: string) {
    await expect(this.page.getByRole("alert")).toContainText(text);
  }
}
```

Notice the locators are **user-facing**: roles and labels. They survive CSS refactors far better than generated class names.

## Step 2: Inject page objects through fixtures

Creating `new LoginPage(page)` in every test works, but fixtures remove boilerplate and let you add shared setup:

```ts
// fixtures/test.ts
import { test as base } from "@playwright/test";
import { LoginPage } from "../pages/login.page";
import { DashboardPage } from "../pages/dashboard.page";

type Pages = {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
};

export const test = base.extend<Pages>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
});

export { expect } from "@playwright/test";
```

```ts
// tests/login.spec.ts
import { test, expect } from "../fixtures/test";

test("valid credentials open the dashboard", async ({
  loginPage,
  dashboardPage,
}) => {
  await loginPage.goto();
  await loginPage.signIn("qa@example.com", "Secret123!");
  await expect(dashboardPage.heading).toHaveText("Dashboard");
});
```

## Step 3: Prefer business actions over raw steps

Compare these two specs:

```ts
// Fragile: test knows implementation details
await page.locator("#email").fill("qa@example.com");
await page.locator("#pwd").fill("Secret123!");
await page.locator(".btn-primary").click();

// Readable: test describes intent
await loginPage.signIn("qa@example.com", "Secret123!");
```

When onboarding a new engineer, the second version explains itself in one line.

## Base page: only when it earns its place

A small `BasePage` can hold shared navigation or URL helpers, but resist building a giant inheritance tree:

```ts
import type { Page } from "@playwright/test";

export class BasePage {
  constructor(protected readonly page: Page) {}

  async goto(path: string) {
    await this.page.goto(path);
    await this.page.waitForLoadState("domcontentloaded");
  }
}
```

Composition (small, focused page/component objects) almost always beats deep inheritance.

## Five POM mistakes to avoid

1. **God objects** — one 600-line `ApplicationPage` with every locator in the app.
2. **Arbitrary waits** — `waitForTimeout(1000)` hides timing bugs instead of fixing them.
3. **Assertions everywhere** — assertions inside every action make failures hard to interpret.
4. **XPath/CSS for everything** — use `getByRole`, `getByLabel`, `getByText`, `getByTestId` first.
5. **POM as a dump of selectors** — expose meaningful methods, not just raw locators.

## Where to go next

- Combine POM with API-driven setup in [API Testing with Playwright](/automation/api-testing-with-playwright).
- Wire the suite into pull requests with [CI/CD Integration for Playwright](/automation/ci-cd-integration-playwright).
- See the full [Playwright + TypeScript Framework](/automation/playwright-framework) blueprint.
